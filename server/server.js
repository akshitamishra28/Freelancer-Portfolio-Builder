const dns = require('node:dns');
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
const { MongoClient, ObjectId } = require('mongodb');
dns.setServers(['8.8.8.8', '8.8.4.4']);

// Load .env from project root first, or fallback to server/.env
const rootEnvPath = path.resolve(__dirname, '../.env');
const localEnvPath = path.resolve(__dirname, '.env');
if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else if (fs.existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
} else {
  dotenv.config();
}

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173,http://127.0.0.1:5173';
const DB_NAME = process.env.DB_NAME || 'freelancer_portfolio';

if (!MONGODB_URI) {
  console.error('ERROR: MONGODB_URI is missing. Copy .env.example to .env and add your MongoDB Atlas URI.');
  process.exit(1);
}

if (!JWT_SECRET) {
  console.error('ERROR: JWT_SECRET is missing. Copy .env.example to .env and set a secure JWT_SECRET.');
  process.exit(1);
}

const app = express();

// Middleware
const allowedOrigins = CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like Postman, curl, or server-to-server)
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));

// Database references (initialized when MongoDB connects)
let client;
let db;
let usersCol;
let profilesCol;
let projectsCol;
let skillsCol;

// =========================================================
// Helper Functions
// =========================================================

function toObjectId(id) {
  if (!id || typeof id !== 'string' || !ObjectId.isValid(id)) {
    return null;
  }
  return new ObjectId(id);
}

function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// Allow http(s) URLs or local public image paths like /images/project.jpg
function isSafeUrl(url) {
  if (!url) return true;
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeTechnologies(input) {
  if (Array.isArray(input)) {
    return input
      .map((item) => String(item).trim())
      .filter(Boolean)
      .slice(0, 15);
  }
  if (typeof input === 'string') {
    return input
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 15);
  }
  return [];
}

function formatUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    createdAt: user.createdAt
  };
}

function formatProfile(profile) {
  if (!profile) return null;
  return {
    id: profile._id.toString(),
    userId: profile.userId.toString(),
    name: profile.name || '',
    profession: profile.profession || '',
    about: profile.about || '',
    email: profile.email || '',
    location: profile.location || '',
    profileImage: profile.profileImage || '',
    isDemo: Boolean(profile.isDemo),
    updatedAt: profile.updatedAt
  };
}

function formatProject(project) {
  return {
    id: project._id.toString(),
    userId: project.userId.toString(),
    title: project.title,
    description: project.description,
    technologies: Array.isArray(project.technologies) ? project.technologies : [],
    imageUrl: project.imageUrl || '',
    projectLink: project.projectLink || '',
    createdAt: project.createdAt,
    updatedAt: project.updatedAt
  };
}

function formatSkill(skill) {
  return {
    id: skill._id.toString(),
    userId: skill.userId.toString(),
    name: skill.name,
    category: skill.category || 'General',
    level: skill.level || 'Intermediate',
    createdAt: skill.createdAt,
    updatedAt: skill.updatedAt
  };
}

// Extract DB name from URI if present, otherwise fall back to DB_NAME
function resolveDbName(uri) {
  try {
    const parsed = new URL(uri.replace('mongodb+srv://', 'https://').replace('mongodb://', 'http://'));
    const pathname = parsed.pathname.replace('/', '').trim();
    if (pathname) return pathname;
  } catch {
    // Fallback below
  }
  return DB_NAME;
}

// =========================================================
// JWT Authentication Middleware
// =========================================================

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access denied. Please log in first.' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: 'Access denied. Token is missing.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const userId = toObjectId(decoded.userId);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid token payload.' });
    }
    req.user = {
      userId,
      userIdString: decoded.userId,
      email: decoded.email
    };
    return next();
  } catch {
    return res.status(401).json({ message: 'Session expired or invalid token. Please log in again.' });
  }
}

// =========================================================
// Health Check Route
// =========================================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: db ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// =========================================================
// Public Portfolio APIs (Read-only, no private auth data)
// =========================================================

app.get('/api/public/portfolio', async (req, res, next) => {
  try {
    let profile = null;

    if (req.query.userId) {
      const targetUserId = toObjectId(String(req.query.userId));
      if (!targetUserId) {
        return res.status(400).json({ message: 'Invalid portfolio user ID.' });
      }
      profile = await profilesCol.findOne({ userId: targetUserId });
    } else {
      // Show demo portfolio by default if seeded, otherwise show latest profile
      profile = await profilesCol.findOne({ isDemo: true });
      if (!profile) {
        profile = await profilesCol.findOne({}, { sort: { updatedAt: -1 } });
      }
    }

    if (!profile) {
      return res.status(404).json({
        message: 'No portfolio found yet. Run the seed script or create an account to build yours.'
      });
    }

    const [projects, skills] = await Promise.all([
      projectsCol.find({ userId: profile.userId }).sort({ createdAt: -1 }).toArray(),
      skillsCol.find({ userId: profile.userId }).sort({ createdAt: 1 }).toArray()
    ]);

    return res.json({
      profile: formatProfile(profile),
      projects: projects.map(formatProject),
      skills: skills.map(formatSkill)
    });
  } catch (err) {
    return next(err);
  }
});

app.get('/api/public/portfolio/:userId', async (req, res, next) => {
  try {
    const targetUserId = toObjectId(req.params.userId);
    if (!targetUserId) {
      return res.status(400).json({ message: 'Invalid portfolio user ID.' });
    }

    const profile = await profilesCol.findOne({ userId: targetUserId });
    if (!profile) {
      return res.status(404).json({ message: 'Portfolio not found.' });
    }

    const [projects, skills] = await Promise.all([
      projectsCol.find({ userId: targetUserId }).sort({ createdAt: -1 }).toArray(),
      skillsCol.find({ userId: targetUserId }).sort({ createdAt: 1 }).toArray()
    ]);

    return res.json({
      profile: formatProfile(profile),
      projects: projects.map(formatProject),
      skills: skills.map(formatSkill)
    });
  } catch (err) {
    return next(err);
  }
});

// =========================================================
// Authentication APIs
// =========================================================

// POST /api/auth/signup - Register a new user
app.post('/api/auth/signup', async (req, res, next) => {
  try {
    const fullName = String(req.body.fullName || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const confirmPassword = req.body.confirmPassword;

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ message: 'Full name must be at least 2 characters long.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }
    if (confirmPassword !== undefined && password !== String(confirmPassword)) {
      return res.status(400).json({ message: 'Password and confirm password do not match.' });
    }

    // Prevent duplicate email registration
    const existingUser = await usersCol.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    // Hash password using bcryptjs (never store plain-text passwords)
    const hashedPassword = await bcrypt.hash(password, 10);
    const now = new Date();

    const userResult = await usersCol.insertOne({
      fullName,
      email,
      password: hashedPassword,
      isDemo: false,
      createdAt: now,
      updatedAt: now
    });

    const userId = userResult.insertedId;

    // Create default profile linked to the new user
    await profilesCol.insertOne({
      userId,
      name: fullName,
      profession: 'Freelance Web Developer',
      about: 'Welcome to my portfolio! Update this bio from your dashboard to share your skills, experience, and services.',
      email,
      location: '',
      profileImage: '',
      isDemo: false,
      createdAt: now,
      updatedAt: now
    });

    const token = jwt.sign(
      { userId: userId.toString(), email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const newUser = {
      _id: userId,
      fullName,
      email,
      createdAt: now
    };

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: formatUser(newUser)
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return next(err);
  }
});

// POST /api/auth/login - Authenticate user and return JWT
app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ message: 'Please enter a valid email and password.' });
    }

    const user = await usersCol.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      message: 'Login successful.',
      token,
      user: formatUser(user)
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me - Get currently logged-in user info (protected)
app.get('/api/auth/me', authMiddleware, async (req, res, next) => {
  try {
    const user = await usersCol.findOne(
      { _id: req.user.userId },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.status(404).json({ message: 'User account not found.' });
    }

    return res.json({ user: formatUser(user) });
  } catch (err) {
    return next(err);
  }
});

// =========================================================
// Profile APIs (Protected)
// =========================================================

// GET /api/profile - Get logged-in user's profile
app.get('/api/profile', authMiddleware, async (req, res, next) => {
  try {
    let profile = await profilesCol.findOne({ userId: req.user.userId });

    if (!profile) {
      const user = await usersCol.findOne(
        { _id: req.user.userId },
        { projection: { password: 0 } }
      );
      const now = new Date();
      const newProfile = {
        userId: req.user.userId,
        name: user ? user.fullName : '',
        profession: 'Freelance Web Developer',
        about: '',
        email: user ? user.email : req.user.email,
        location: '',
        profileImage: '',
        isDemo: false,
        createdAt: now,
        updatedAt: now
      };
      const result = await profilesCol.insertOne(newProfile);
      profile = { ...newProfile, _id: result.insertedId };
    }

    return res.json({ profile: formatProfile(profile) });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/profile - Update logged-in user's profile
app.put('/api/profile', authMiddleware, async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const profession = String(req.body.profession || '').trim();
    const about = String(req.body.about || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const location = String(req.body.location || '').trim();
    const profileImage = String(req.body.profileImage || '').trim();

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Name is required (at least 2 characters).' });
    }
    if (!profession) {
      return res.status(400).json({ message: 'Profession is required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid contact email.' });
    }
    if (!isSafeUrl(profileImage)) {
      return res.status(400).json({ message: 'Profile image URL must start with http://, https://, or /.' });
    }

    const now = new Date();
    const updateDoc = {
      name: name.slice(0, 100),
      profession: profession.slice(0, 120),
      about: about.slice(0, 2000),
      email,
      location: location.slice(0, 120),
      profileImage: profileImage.slice(0, 500),
      updatedAt: now
    };

    const result = await profilesCol.findOneAndUpdate(
      { userId: req.user.userId },
      {
        $set: updateDoc,
        $setOnInsert: {
          userId: req.user.userId,
          isDemo: false,
          createdAt: now
        }
      },
      { upsert: true, returnDocument: 'after' }
    );

    return res.json({
      message: 'Profile updated successfully.',
      profile: formatProfile(result)
    });
  } catch (err) {
    return next(err);
  }
});

// =========================================================
// Project CRUD APIs (Protected, user-scoped)
// =========================================================

// GET /api/projects - Get all projects belonging to the logged-in user
app.get('/api/projects', authMiddleware, async (req, res, next) => {
  try {
    const projects = await projectsCol
      .find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .toArray();

    return res.json({ projects: projects.map(formatProject) });
  } catch (err) {
    return next(err);
  }
});

// POST /api/projects - Add a new project
app.post('/api/projects', authMiddleware, async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    const description = String(req.body.description || '').trim();
    const technologies = normalizeTechnologies(req.body.technologies);
    const imageUrl = String(req.body.imageUrl || '').trim();
    const projectLink = String(req.body.projectLink || '').trim();

    if (!title || title.length < 2) {
      return res.status(400).json({ message: 'Project title is required.' });
    }
    if (!description || description.length < 10) {
      return res.status(400).json({ message: 'Description must be at least 10 characters long.' });
    }
    if (technologies.length === 0) {
      return res.status(400).json({ message: 'Please list at least one technology used.' });
    }
    if (!isSafeUrl(imageUrl)) {
      return res.status(400).json({ message: 'Project image URL must start with http://, https://, or /.' });
    }
    if (!isSafeUrl(projectLink)) {
      return res.status(400).json({ message: 'Project link must start with http:// or https://.' });
    }

    const now = new Date();
    const newProject = {
      userId: req.user.userId,
      title: title.slice(0, 120),
      description: description.slice(0, 1500),
      technologies,
      imageUrl: imageUrl.slice(0, 500),
      projectLink: projectLink.slice(0, 500),
      createdAt: now,
      updatedAt: now
    };

    const result = await projectsCol.insertOne(newProject);
    return res.status(201).json({
      message: 'Project added successfully.',
      project: formatProject({ ...newProject, _id: result.insertedId })
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/projects/:id - Update an existing project owned by the logged-in user
app.put('/api/projects/:id', authMiddleware, async (req, res, next) => {
  try {
    const projectId = toObjectId(req.params.id);
    if (!projectId) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const title = String(req.body.title || '').trim();
    const description = String(req.body.description || '').trim();
    const technologies = normalizeTechnologies(req.body.technologies);
    const imageUrl = String(req.body.imageUrl || '').trim();
    const projectLink = String(req.body.projectLink || '').trim();

    if (!title || title.length < 2) {
      return res.status(400).json({ message: 'Project title is required.' });
    }
    if (!description || description.length < 10) {
      return res.status(400).json({ message: 'Description must be at least 10 characters long.' });
    }
    if (technologies.length === 0) {
      return res.status(400).json({ message: 'Please list at least one technology used.' });
    }
    if (!isSafeUrl(imageUrl)) {
      return res.status(400).json({ message: 'Project image URL must start with http://, https://, or /.' });
    }
    if (!isSafeUrl(projectLink)) {
      return res.status(400).json({ message: 'Project link must start with http:// or https://.' });
    }

    const updated = await projectsCol.findOneAndUpdate(
      { _id: projectId, userId: req.user.userId },
      {
        $set: {
          title: title.slice(0, 120),
          description: description.slice(0, 1500),
          technologies,
          imageUrl: imageUrl.slice(0, 500),
          projectLink: projectLink.slice(0, 500),
          updatedAt: new Date()
        }
      },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    return res.json({
      message: 'Project updated successfully.',
      project: formatProject(updated)
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/projects/:id - Delete a project owned by the logged-in user
app.delete('/api/projects/:id', authMiddleware, async (req, res, next) => {
  try {
    const projectId = toObjectId(req.params.id);
    if (!projectId) {
      return res.status(400).json({ message: 'Invalid project ID.' });
    }

    const result = await projectsCol.deleteOne({
      _id: projectId,
      userId: req.user.userId
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    return res.json({ message: 'Project deleted successfully.' });
  } catch (err) {
    return next(err);
  }
});

// =========================================================
// Skills CRUD APIs (Protected, user-scoped)
// =========================================================

// GET /api/skills - Get all skills belonging to the logged-in user
app.get('/api/skills', authMiddleware, async (req, res, next) => {
  try {
    const skills = await skillsCol
      .find({ userId: req.user.userId })
      .sort({ createdAt: 1 })
      .toArray();

    return res.json({ skills: skills.map(formatSkill) });
  } catch (err) {
    return next(err);
  }
});

// POST /api/skills - Add a new skill
app.post('/api/skills', authMiddleware, async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const category = String(req.body.category || 'Frontend').trim();
    const level = String(req.body.level || 'Intermediate').trim();

    if (!name) {
      return res.status(400).json({ message: 'Skill name is required.' });
    }

    const allowedLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
    const validLevel = allowedLevels.includes(level) ? level : 'Intermediate';

    const now = new Date();
    const newSkill = {
      userId: req.user.userId,
      name: name.slice(0, 60),
      category: category.slice(0, 40) || 'General',
      level: validLevel,
      createdAt: now,
      updatedAt: now
    };

    const result = await skillsCol.insertOne(newSkill);
    return res.status(201).json({
      message: 'Skill added successfully.',
      skill: formatSkill({ ...newSkill, _id: result.insertedId })
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/skills/:id - Update a skill owned by the logged-in user
app.put('/api/skills/:id', authMiddleware, async (req, res, next) => {
  try {
    const skillId = toObjectId(req.params.id);
    if (!skillId) {
      return res.status(400).json({ message: 'Invalid skill ID.' });
    }

    const name = String(req.body.name || '').trim();
    const category = String(req.body.category || 'Frontend').trim();
    const level = String(req.body.level || 'Intermediate').trim();

    if (!name) {
      return res.status(400).json({ message: 'Skill name is required.' });
    }

    const allowedLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
    const validLevel = allowedLevels.includes(level) ? level : 'Intermediate';

    const updated = await skillsCol.findOneAndUpdate(
      { _id: skillId, userId: req.user.userId },
      {
        $set: {
          name: name.slice(0, 60),
          category: category.slice(0, 40) || 'General',
          level: validLevel,
          updatedAt: new Date()
        }
      },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    return res.json({
      message: 'Skill updated successfully.',
      skill: formatSkill(updated)
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/skills/:id - Delete a skill owned by the logged-in user
app.delete('/api/skills/:id', authMiddleware, async (req, res, next) => {
  try {
    const skillId = toObjectId(req.params.id);
    if (!skillId) {
      return res.status(400).json({ message: 'Invalid skill ID.' });
    }

    const result = await skillsCol.deleteOne({
      _id: skillId,
      userId: req.user.userId
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Skill not found.' });
    }

    return res.json({ message: 'Skill deleted successfully.' });
  } catch (err) {
    return next(err);
  }
});

// =========================================================
// Error Handling Middleware
// =========================================================

app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body.' });
  }
  return res.status(500).json({ message: 'Something went wrong on the server.' });
});

// =========================================================
// Connect to MongoDB and Start Server
// =========================================================

async function startServer() {
  try {
    client = new MongoClient(MONGODB_URI);
    await client.connect();

    const dbName = resolveDbName(MONGODB_URI);
    db = client.db(dbName);

    usersCol = db.collection('users');
    profilesCol = db.collection('profiles');
    projectsCol = db.collection('projects');
    skillsCol = db.collection('skills');

    // Create helpful indexes for faster queries and unique email enforcement
    await Promise.all([
      usersCol.createIndex({ email: 1 }, { unique: true }),
      profilesCol.createIndex({ userId: 1 }, { unique: true }),
      projectsCol.createIndex({ userId: 1, createdAt: -1 }),
      skillsCol.createIndex({ userId: 1 })
    ]);

    console.log(`Connected to MongoDB database: ${dbName}`);

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }
}

// Graceful shutdown
async function shutdown() {
  if (client) {
    await client.close();
  }
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startServer();

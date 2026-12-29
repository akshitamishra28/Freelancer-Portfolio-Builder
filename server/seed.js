/**
 * Optional Seed Script for Demo Portfolio Data
 * --------------------------------------------
 * Run with: npm run seed (inside the server/ folder)
 *
 * This populates MongoDB with one fictional sample freelancer portfolio
 * (Aarav Mehta) including 4 projects and 8 skills so the public portfolio
 * looks great right away.
 *
 * NOTE: For security, the demo user receives a randomly generated password
 * that is never printed or hardcoded. To test the Admin Dashboard, register
 * your own account from the Signup page!
 */

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const { MongoClient } = require('mongodb');

const rootEnvPath = path.resolve(__dirname, '../.env');
const localEnvPath = path.resolve(__dirname, '.env');
if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath });
} else if (fs.existsSync(localEnvPath)) {
  dotenv.config({ path: localEnvPath });
} else {
  dotenv.config();
}

const MONGODB_URI = process.env.MONGODB_URI;
const DEFAULT_DB_NAME = process.env.DB_NAME || 'freelancer_portfolio';

if (!MONGODB_URI) {
  console.error('ERROR: MONGODB_URI is not set in your .env file.');
  process.exit(1);
}

function resolveDbName(uri) {
  try {
    const parsed = new URL(uri.replace('mongodb+srv://', 'https://').replace('mongodb://', 'http://'));
    const pathname = parsed.pathname.replace('/', '').trim();
    if (pathname) return pathname;
  } catch {
    // Fallback below
  }
  return DEFAULT_DB_NAME;
}

const DEMO_EMAIL = 'aarav.demo@portfoliobuilder.example';

const demoProfileData = {
  name: 'Aarav Mehta',
  profession: 'Full Stack Web Developer & UI Engineer',
  about:
    'I am a passionate full-stack freelancer specializing in clean, fast, and responsive web applications using React, Node.js, Express, and MongoDB. I love turning complex ideas into intuitive digital products that help startups and small businesses grow online. Currently available for freelance projects, web app MVPs, and custom portfolio sites.',
  email: 'hello@aaravmehta.dev',
  location: 'Bengaluru, India',
  profileImage: '/images/avatar-aarav.jpg',
  isDemo: true
};

const demoProjects = [
  {
    title: 'ShopNest E-Commerce Storefront',
    description:
      'A modern responsive online storefront featuring product filtering, slide-out shopping cart management, wishlist saving, and an order checkout workflow backed by REST APIs.',
    technologies: ['React', 'Node.js', 'Express', 'MongoDB'],
    imageUrl: '/images/project-ecommerce.jpg',
    projectLink: 'https://github.com/example/shopnest-ecommerce'
  },
  {
    title: 'TaskFlow Kanban Workspace',
    description:
      'A collaborative project tracking board with customizable workflow columns, task progress indicators, team assignment labels, and clean responsive card layouts for agile teams.',
    technologies: ['React', 'JavaScript', 'CSS3', 'REST API'],
    imageUrl: '/images/project-taskflow.jpg',
    projectLink: 'https://github.com/example/taskflow-kanban'
  },
  {
    title: 'Spendwise Personal Expense Tracker',
    description:
      'An interactive finance dashboard that helps freelancers track monthly income, categorize expenses, monitor savings goals, and visualize spending trends with clean charts.',
    technologies: ['React', 'Express', 'MongoDB', 'JWT'],
    imageUrl: '/images/project-expense.jpg',
    projectLink: 'https://github.com/example/spendwise-tracker'
  },
  {
    title: 'CodeLabs Online Learning Portal',
    description:
      'An engaging e-learning platform for developers with course progress tracking, structured video modules, coding practice cards, and daily streak analytics.',
    technologies: ['React', 'Node.js', 'MongoDB', 'HTML5'],
    imageUrl: '/images/project-learning.jpg',
    projectLink: 'https://github.com/example/codelabs-portal'
  }
];

const demoSkills = [
  { name: 'React.js', category: 'Frontend', level: 'Advanced' },
  { name: 'JavaScript (ES6+)', category: 'Frontend', level: 'Advanced' },
  { name: 'HTML5 & CSS3', category: 'Frontend', level: 'Expert' },
  { name: 'Node.js', category: 'Backend', level: 'Advanced' },
  { name: 'Express.js', category: 'Backend', level: 'Advanced' },
  { name: 'MongoDB', category: 'Database', level: 'Intermediate' },
  { name: 'RESTful APIs', category: 'Backend', level: 'Advanced' },
  { name: 'Git & GitHub', category: 'Tools', level: 'Intermediate' }
];

async function seedDatabase() {
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    const db = client.db(resolveDbName(MONGODB_URI));

    const usersCol = db.collection('users');
    const profilesCol = db.collection('profiles');
    const projectsCol = db.collection('projects');
    const skillsCol = db.collection('skills');

    const now = new Date();

    // Create or reuse demo user with a random non-public password hash
    let demoUser = await usersCol.findOne({ email: DEMO_EMAIL });
    if (!demoUser) {
      const randomSecretPassword = crypto.randomBytes(32).toString('hex');
      const hashedPassword = await bcrypt.hash(randomSecretPassword, 10);
      const insertResult = await usersCol.insertOne({
        fullName: demoProfileData.name,
        email: DEMO_EMAIL,
        password: hashedPassword,
        isDemo: true,
        createdAt: now,
        updatedAt: now
      });
      demoUser = { _id: insertResult.insertedId };
    }

    const demoUserId = demoUser._id;

    // Upsert demo profile
    await profilesCol.updateOne(
      { userId: demoUserId },
      {
        $set: { ...demoProfileData, userId: demoUserId, updatedAt: now },
        $setOnInsert: { createdAt: now }
      },
      { upsert: true }
    );

    // Replace demo projects cleanly (idempotent)
    await projectsCol.deleteMany({ userId: demoUserId });
    await projectsCol.insertMany(
      demoProjects.map((project, index) => ({
        ...project,
        userId: demoUserId,
        createdAt: new Date(now.getTime() - (demoProjects.length - index) * 60000),
        updatedAt: now
      }))
    );

    // Replace demo skills cleanly (idempotent)
    await skillsCol.deleteMany({ userId: demoUserId });
    await skillsCol.insertMany(
      demoSkills.map((skill, index) => ({
        ...skill,
        userId: demoUserId,
        createdAt: new Date(now.getTime() + index * 1000),
        updatedAt: now
      }))
    );

    console.log('Demo portfolio seeded successfully!');
    console.log(`- Profile: ${demoProfileData.name}`);
    console.log(`- Projects: ${demoProjects.length}`);
    console.log(`- Skills: ${demoSkills.length}`);
    console.log('Tip: Register your own account on the Signup page to manage your own portfolio.');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  } finally {
    await client.close();
  }
}

seedDatabase();

# Freelancer Portfolio Builder

A clean, modern, and beginner-friendly **Full Stack Development (FSD)** mini-project that lets freelancers register, log in, manage their profile, skills, and projects from a private admin dashboard, and showcase their work on a dynamic public portfolio page.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React.js, Vite, HTML5, Vanilla CSS, JavaScript, React Router |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Official MongoDB Node.js Driver) |
| **Authentication** | `bcryptjs` (password hashing) + JSON Web Tokens (`jsonwebtoken`) |

> No complex frameworks (Next.js, Redux, TypeScript, Tailwind, Docker, GraphQL, or Mongoose) are used — making the code easy to read, run, and explain during a college viva.

---

## Key Features

- **Public Portfolio Page (`/`)**
  - Responsive navigation bar
  - Gradient Hero section with freelancer name, profession, portrait, and live counts
  - About Me section with email and location
  - Skills section with categories and proficiency bars
  - Featured Projects section with preview images, tech tags, and links
  - Contact section with direct email button and one-click Copy Email
  - Professional footer
- **Authentication System**
  - Signup page with validation, password match check, duplicate email prevention, and `bcryptjs` hashing
  - Login page with credential verification and JWT token generation
  - Protected dashboard routes (unauthorized users are redirected to `/login`)
  - Protected backend APIs with Express JWT middleware
  - Logout functionality
- **Admin Dashboard (`/dashboard`)**
  - **Overview:** Welcome message, total projects count, total skills count, profile completion %, shareable public URL, and recent projects
  - **Profile Management:** Edit name, profession, contact email, location, profile image URL, and About Me bio
  - **Project Management (Full CRUD):** Add, view, search, edit, and delete projects (title, description, technologies, image URL, project link)
  - **Skills Management (Full CRUD):** Add, view, edit, and delete skills (name, category, proficiency level)

---

## Project Folder Structure

```text
Freelancer-Portfolio-Builder/
├── client/                     # React + Vite frontend
│   ├── public/
│   │   └── images/             # Sample portfolio avatar & project preview images
│   ├── src/
│   │   ├── components/
│   │   │   ├── Footer.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── PortfolioPage.jsx
│   │   │   └── SignupPage.jsx
│   │   ├── api.js              # Fetch helper with JWT header
│   │   ├── App.jsx             # App routes & session check
│   │   ├── main.jsx            # Entry point
│   │   └── style.css           # Complete responsive styling
│   ├── index.html
│   ├── vite.config.js          # Proxies /api to backend port 5000
│   └── package.json
├── server/                     # Node.js + Express backend
│   ├── server.js               # REST API, auth middleware, MongoDB connection
│   ├── seed.js                 # Optional demo portfolio seeder
│   └── package.json
├── .env.example                # Environment variable template
├── .gitignore
└── README.md
```

---

## Step-by-Step Setup Guide

### 1. Extract the ZIP File
1. Right-click **`Freelancer-Portfolio-Builder.zip`** and extract it to a folder (for example, `Desktop/Freelancer-Portfolio-Builder`).
2. Open the extracted folder in **VS Code**.

### 2. Prerequisites
Make sure **Node.js (v18 or newer)** is installed. Verify in your terminal:
```bash
node -v
npm -v
```

### 3. Install Dependencies
Open **two terminals** (or run sequentially):

**Backend dependencies:**
```bash
cd server
npm install
```

**Frontend dependencies:**
```bash
cd client
npm install
```

### 4. Create a Free MongoDB Atlas Database
1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free account.
2. Click **Build a Database** → choose the **M0 Free** tier → click **Create Deployment**.
3. Under **Database Access**, create a database user (save the **username** and **password**).
4. Under **Network Access**, click **Add IP Address** → select **Allow Access from Anywhere (`0.0.0.0/0`)** for development testing → click **Confirm**.
5. Go to **Database** → click **Connect** → choose **Drivers (Node.js)** → copy the connection string.
   It looks like:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/freelancer_portfolio?retryWrites=true&w=majority
   ```
   Replace `<username>` and `<password>` with your database user credentials (and make sure the database name `freelancer_portfolio` is before `?retryWrites=true`).

### 5. Configure the `.env` File
1. In the **root folder** (`Freelancer-Portfolio-Builder/`), copy `.env.example` and rename the copy to `.env`.
   - On Windows PowerShell: `copy .env.example .env`
   - On macOS/Linux: `cp .env.example .env`
2. Open `.env` and fill in your real values:
   ```env
   MONGODB_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_PRIVATE_RANDOM_SECRET
PORT=5000
CLIENT_URL=http://localhost:5173
   ```
   > **Never share or commit your `.env` file.** It is already ignored in `.gitignore`.

### 6. (Optional) Seed Demo Portfolio Data
To populate the public homepage with a realistic sample freelancer profile (**Aarav Mehta** with **4 projects** and **8 skills**):
```bash
cd server
npm run seed
```
> **Security Note:** For safety, the seeded demo user receives a randomly generated password that is never printed or hardcoded. To log in to the Admin Dashboard, register your own account on the **Signup** page.

### 7. Start the Backend Server
In your first terminal inside `server/`:
```bash
npm start
```
(Or use `npm run dev` on Node 18+/22+ to auto-restart on file changes.)

You should see:
```text
Connected to MongoDB database: freelancer_portfolio
Server running on http://localhost:5000
```

### 8. Start the React Frontend
In your second terminal inside `client/`:
```bash
npm run dev
```
Open your browser and visit:
```text
http://localhost:5173
```

---

## How to Use & Test the App

### Register a New Account
1. Click **Build Yours** (or visit `http://localhost:5173/signup`).
2. Enter your **Full Name**, **Email Address**, **Password** (min 6 characters), and **Confirm Password**.
3. Click **Create Account**. Your password is hashed using `bcryptjs` and saved in the `users` collection in MongoDB, and you are redirected to `/dashboard`.

### Log In & Logout
1. Click **Sign out** in the dashboard sidebar to clear your JWT token.
2. Try opening `http://localhost:5173/dashboard` while logged out — you will automatically be redirected to `/login`.
3. Log back in with your registered email and password.

### Test CRUD Operations
1. **Profile Management (`PUT /api/profile`):**
   - Go to **Profile** in the sidebar.
   - Update your name, profession, contact email, location, profile image URL, and bio.
   - Click **Save Profile** and verify the success toast.
2. **Project Management (`POST`, `GET`, `PUT`, `DELETE /api/projects`):**
   - Go to **Projects** → click **Add Project**.
   - Enter Title, Description, comma-separated Technologies (e.g., `React, Node.js, MongoDB`), optional Image URL (e.g., `/images/project-ecommerce.jpg`), and optional Project Link.
   - Edit an existing project using the pencil icon.
   - Delete a project using the trash icon and confirm.
3. **Skills Management (`POST`, `GET`, `PUT`, `DELETE /api/skills`):**
   - Go to **Skills** → enter a Skill Name, choose Category & Level → click **Add Skill**.
   - Click the pencil icon on a skill row to edit and click **Update Skill**.
   - Click the trash icon to delete a skill.
4. **View Live Public Portfolio:**
   - Click **View My Portfolio** in the sidebar or top bar (opens `/portfolio/<your-user-id>`).
   - Every change you save in the dashboard appears immediately from MongoDB!

---

## REST API Reference

### Authentication APIs
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/signup` | Public | Register a new user & create default profile |
| `POST` | `/api/auth/login` | Public | Verify credentials & return JWT |
| `GET` | `/api/auth/me` | Protected | Return currently authenticated user |

### Profile APIs
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/profile` | Protected | Get logged-in user's profile |
| `PUT` | `/api/profile` | Protected | Update logged-in user's profile |

### Project APIs
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/projects` | Protected | List logged-in user's projects |
| `POST` | `/api/projects` | Protected | Create a new project |
| `PUT` | `/api/projects/:id` | Protected | Update owned project by ID |
| `DELETE` | `/api/projects/:id` | Protected | Delete owned project by ID |

### Skills APIs
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/skills` | Protected | List logged-in user's skills |
| `POST` | `/api/skills` | Protected | Add a new skill |
| `PUT` | `/api/skills/:id` | Protected | Update owned skill by ID |
| `DELETE` | `/api/skills/:id` | Protected | Delete owned skill by ID |

### Public Portfolio & Health APIs
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/public/portfolio` | Public | Load featured/demo public portfolio (no passwords) |
| `GET` | `/api/public/portfolio/:userId` | Public | Load a specific user's public portfolio |
| `GET` | `/api/health` | Public | Check backend & database status |

---

## MongoDB Collections

| Collection | Purpose | Relationship |
| --- | --- | --- |
| `users` | Account credentials (`fullName`, `email`, hashed `password`) | Primary user `_id` |
| `profiles` | Public bio, profession, contact email, location, avatar URL | Linked via `userId` (unique) |
| `projects` | Project title, description, technologies array, image URL, link | Linked via `userId` |
| `skills` | Skill name, category, proficiency level | Linked via `userId` |

---

## Quick Viva Explanation Points

1. **Why Vite + React?** Fast dev server, modular reusable components (`Navbar`, `Sidebar`, `Footer`, `ProtectedRoute`), and clean state management using `useState` and `useEffect`.
2. **How does authentication work?** Passwords are never saved in plain text — `bcryptjs` hashes them with 10 salt rounds. On login, the server verifies the hash and signs a JWT containing `userId` and `email`. Protected routes require `Authorization: Bearer <token>`.
3. **How is user data isolated?** Every query in `/api/profile`, `/api/projects`, and `/api/skills` filters by `userId: req.user.userId` from the verified JWT token, so one user cannot edit or delete another user's records.
4. **How do frontend and backend communicate?** React calls REST APIs using `fetch` inside `client/src/api.js`. During development, `vite.config.js` proxies `/api` requests to `http://localhost:5000`.
5. **Why the official MongoDB driver?** Directly demonstrates MongoDB collections, `ObjectId`, `findOne`, `insertOne`, `findOneAndUpdate`, `deleteOne`, and indexes without ORM abstraction.

---

## Troubleshooting

- **`MONGODB_URI is missing`:** Make sure `.env` is in `Freelancer-Portfolio-Builder/` (or `server/`) and not still named `.env.example`.
- **MongoDB connection timeout:** Check that your Atlas **Network Access** includes `0.0.0.0/0` (or your current IP) and your username/password have no unescaped special characters.
- **`Unable to connect to the server`:** Confirm the backend terminal (`node server.js`) is running on port `5000`.
- **Empty public portfolio message:** Run `npm run seed` inside `server/`, or sign up and add your own profile, skills, and projects.

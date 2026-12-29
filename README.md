# Freelancer Portfolio Builder

## 1. Project Introduction

The **Freelancer Portfolio Builder** is a full-stack web application developed as a Full Stack Development (FSD) project. It allows freelancers to create, manage and showcase their professional portfolios online.

Users can register and log in to the application, manage their personal information, add skills, and maintain their projects through a dashboard. The application also provides a public portfolio page where visitors can view the freelancer's professional details and work.

## 2. Project Objectives

The main objectives of this project are:

- To develop a user-friendly portfolio management platform.
- To provide secure user registration and login functionality.
- To allow freelancers to manage their personal profiles.
- To provide options to add, edit, view and delete projects.
- To manage skills and their proficiency levels.
- To store user information using MongoDB.
- To understand frontend and backend integration.
- To implement REST APIs using Express.js.
- To understand CRUD operations in a real-world application.

## 3. Technologies Used

The following technologies are used in this project:

| Technology | Purpose |
|---|---|
| HTML5 | Structure of web pages |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| React.js | Frontend development |
| Vite | Frontend development server |
| Node.js | Backend runtime environment |
| Express.js | Backend API development |
| MongoDB Atlas | Cloud database |
| MongoDB Node.js Driver | Database connectivity and operations |
| bcryptjs | Password hashing |
| JSON Web Token (JWT) | User authentication |
| React Router | Frontend navigation |

## 4. Project Features

### User Authentication
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected dashboard routes.
- Logout functionality.

### Profile Management
- Update name and profession.
- Update email and location.
- Add profile image and biography.

### Project Management
- Add new projects.
- View saved projects.
- Edit project information.
- Delete projects.

### Skills Management
- Add new skills.
- Select skill categories.
- Set proficiency levels.
- Edit and delete skills.

### Public Portfolio
- Display freelancer information.
- Showcase skills and projects.
- Provide contact information.
- Responsive user interface.

## 5. Project Folder Structure

```text
Freelancer-Portfolio-Builder/
│
├── client/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/
│   ├── server.js
│   ├── seed.js
│   └── package.json
│
├── .env.example
├── .gitignore
└── README.md
```

## 6. Dependencies Used

### Frontend Dependencies

- React
- React DOM
- React Router DOM
- Vite

### Backend Dependencies

- Express
- MongoDB
- CORS
- bcryptjs
- jsonwebtoken
- dotenv

Development dependencies are managed through the respective `package.json` files.

## 7. Installation Instructions

### Step 1: Install Node.js

Download and install Node.js from:

https://nodejs.org/

Verify the installation:

```bash
node -v
npm -v
```

### Step 2: Download the Project

Clone the GitHub repository:

```bash
git clone https://github.com/akshitamishra28/Freelancer-Portfolio-Builder.git
```

Open the project folder:

```bash
cd Freelancer-Portfolio-Builder
```

### Step 3: Install Backend Dependencies

Navigate to the server folder:

```bash
cd server
npm install
```

### Step 4: Install Frontend Dependencies

Open another terminal in the project folder:

```bash
cd client
npm install
```

### Step 5: Configure MongoDB Atlas

1. Create an account on MongoDB Atlas.
2. Create a database deployment.
3. Create a database user.
4. Configure Network Access.
5. Copy the MongoDB connection string.

### Step 6: Configure Environment Variables

Create a `.env` file in the project root by copying `.env.example`.

For Windows PowerShell:

```powershell
copy .env.example .env
```

Add your own private configuration in the local `.env` file:

```env
MONGODB_URI=YOUR_MONGODB_CONNECTION_STRING
JWT_SECRET=YOUR_PRIVATE_RANDOM_SECRET
PORT=5000
CLIENT_URL=http://localhost:5173
```

**Note:** Never upload or share the actual `.env` file. Keep real credentials private. The `.env.example` file should contain placeholders only.

## 8. Steps to Execute the Project

The frontend and backend must run in separate terminals.

### Step 1: Start the Backend

Open the terminal and navigate to the server folder:

```bash
cd server
npm start
```

The backend server runs at:

`http://localhost:5000`

### Step 2: Start the Frontend

Open another terminal and navigate to the client folder:

```bash
cd client
npm run dev
```

The frontend development server runs at:

`http://localhost:5173`

### Step 3: Open the Application

Open the browser and visit:

`http://localhost:5173`

Register an account, log in and start managing your freelancer portfolio.

## 9. Database Description

MongoDB Atlas is used to store application data.

The project uses the following collections:

| Collection | Description |
|---|---|
| users | Stores user account information and hashed passwords |
| profiles | Stores freelancer profile details |
| projects | Stores project information |
| skills | Stores user skills and proficiency levels |

## 10. REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/signup | Register a user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get authenticated user |
| GET | /api/profile | Get profile |
| PUT | /api/profile | Update profile |
| GET | /api/projects | Get projects |
| POST | /api/projects | Add project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |
| GET | /api/skills | Get skills |
| POST | /api/skills | Add skill |
| PUT | /api/skills/:id | Update skill |
| DELETE | /api/skills/:id | Delete skill |

## 11. Conclusion

The Freelancer Portfolio Builder is a full-stack web application that provides freelancers with an easy way to create and manage their professional portfolios.

This project helped in understanding frontend development, backend development, database connectivity, REST API integration, authentication and CRUD operations using modern web technologies.
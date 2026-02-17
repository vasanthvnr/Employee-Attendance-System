# Attendance Companion — Employee Attendance Management System

Preview URL : https://attendance-employee-system.netlify.app/login

A modern, professional, full-stack Employee Attendance System with real-time tracking, role-based dashboards, and comprehensive reporting capabilities. Built with React, Node.js/Express, MongoDB, and Tailwind CSS.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Prerequisites](#prerequisites)
- [Setup Instructions](#setup-instructions)
- [How to Run](#how-to-run)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Demo Credentials](#demo-credentials)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Project Overview

**Attendance Companion** is a comprehensive attendance management system designed for organizations to track employee attendance, manage leave, generate reports, and monitor team productivity. The system features:

- **Dual-role system**: Employee and Manager portals with distinct functionalities
- **Real-time attendance tracking**: Check-in/check-out with timestamps
- **Smart attendance status detection**: Automatically determines late arrivals, half-days, and absences
- **Comprehensive analytics**: Dashboard with charts, statistics, and trends
- **Team management**: Managers can view all employees' attendance records
- **Export capabilities**: Generate CSV reports for data analysis

---

## ✨ Features

### Employee Portal
- **Dashboard** 
  - Real-time statistics cards (Present Days, Absent Days, Late Days, Half-Days)
  - Weekly bar chart showing attendance trends
  - Monthly pie chart for attendance distribution
  - Today's attendance status banner
  
- **Mark Attendance**
  - Live clock display
  - Quick Check In button
  - Quick Check Out button
  - Real-time timestamp recording
  
- **Attendance History**
  - Calendar view with color-coded days
    - Green = Present
    - Red = Absent
    - Yellow = Late
    - Orange = Half-Day
  - Detailed table view with date, status, check-in/out times
  - Click on dates to view detailed information
  
- **Profile**
  - View personal employee information
  - Display employee ID, department, contact details

### Manager Portal
- **Dashboard**
  - Team statistics overview
  - Weekly attendance trends chart
  - Overall attendance rate visualization
  - Recent activity feed showing team actions
  
- **All Employees Attendance**
  - Searchable and filterable employee attendance table
  - Filter by employee name, date range, and status
  - Export attendance data to CSV
  - View attendance history for all team members
  
- **Team Calendar**
  - Calendar view of all team members' attendance
  - Filterable by individual employee
  - Color-coded status visualization
  
- **Reports**
  - Date range picker for custom reports
  - Employee-wise filtering
  - Summary statistics (total present, absent, late, etc.)
  - CSV export for external analysis

---

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing
- **CORS** - Cross-Origin Resource Sharing
- **Morgan** - HTTP request logger
- **csv-stringify** - CSV report generation

### Frontend
- **React 18** - UI library
- **TypeScript** - Static type checking
- **Vite** - Fast build tool and dev server
- **Zustand** - State management
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Reusable React components
- **Recharts** - React charting library
- **date-fns** - Modern date utility library
- **React Query** - Server state management
- **React Hook Form** - Form management
- **ESLint** - Code quality tool
- **Vitest** - Unit testing framework

---

## 📁 Project Structure

```
Attendance-companion/
├── backend/                          # Node.js/Express backend
│   ├── server.js                     # Main server file
│   ├── package.json                  # Backend dependencies
│   ├── .env                          # Environment variables
│   ├── clearToday.js                 # Utility script to reset daily attendance
│   ├── postman_collection.json       # Postman API collection
│   ├── config/
│   │   └── db.js                     # MongoDB connection configuration
│   ├── controllers/
│   │   ├── authController.js         # Authentication logic (login, register)
│   │   ├── attendanceController.js   # Attendance CRUD operations
│   │   └── dashboardController.js    # Dashboard statistics calculations
│   ├── middleware/
│   │   └── auth.js                   # JWT authentication middleware
│   ├── models/
│   │   ├── User.js                   # User schema (name, email, role, dept)
│   │   └── Attendance.js             # Attendance schema (check-in/out, status)
│   ├── routes/
│   │   ├── auth.js                   # Auth endpoints
│   │   ├── attendance.js             # Attendance endpoints
│   │   └── dashboard.js              # Dashboard endpoints
│   └── seed/
│       └── seed.js                   # Database seeding script
│
└── frontend/                          # React/TypeScript frontend
    ├── package.json                  # Frontend dependencies
    ├── vite.config.ts                # Vite configuration
    ├── tsconfig.json                 # TypeScript configuration
    ├── tailwind.config.ts            # Tailwind CSS configuration
    ├── index.html                    # HTML entry point
    ├── public/
    │   └── robots.txt
    ├── src/
    │   ├── main.tsx                  # React entry point
    │   ├── App.tsx                   # Main App component
    │   ├── App.css                   # Global styles
    │   ├── index.css                 # Base CSS
    │   ├── vite-env.d.ts             # Vite type definitions
    │   ├── components/
    │   │   ├── AppLayout.tsx         # Main app layout wrapper
    │   │   ├── AttendanceCalendar.tsx # Calendar component
    │   │   ├── NavLink.tsx           # Navigation link component
    │   │   ├── StatsCard.tsx         # Statistics card component
    │   │   └── ui/                   # shadcn/ui components library
    │   ├── pages/
    │   │   ├── Index.tsx             # Home page
    │   │   ├── Login.tsx             # Login page
    │   │   ├── Register.tsx          # Registration page
    │   │   ├── NotFound.tsx          # 404 page
    │   │   ├── employee/
    │   │   │   ├── Dashboard.tsx     # Employee dashboard
    │   │   │   ├── MarkAttendance.tsx # Check-in/out page
    │   │   │   ├── AttendanceHistory.tsx # History & calendar view
    │   │   │   └── Profile.tsx       # Employee profile
    │   │   └── manager/
    │   │       ├── Dashboard.tsx     # Manager dashboard
    │   │       ├── AllEmployees.tsx  # All employees table
    │   │       ├── TeamCalendar.tsx  # Team calendar view
    │   │       └── Reports.tsx       # Reports & exports
    │   ├── services/
    │   │   └── api.ts                # API client (Axios/Fetch)
    │   ├── stores/
    │   │   └── attendanceStore.ts    # Zustand store for attendance
    │   ├── lib/
    │   │   └── utils.ts              # Utility functions
    │   ├── hooks/
    │   │   ├── use-mobile.tsx        # Mobile detection hook
    │   │   └── use-toast.ts          # Toast notification hook
    │   ├── data/
    │   │   └── mockData.ts           # Mock data for development
    │   └── test/
    │       ├── example.test.ts       # Example tests
    │       └── setup.ts              # Test setup
    └── README.md                     # Frontend README

```

---

## 🔐 Environment Variables

### Backend (.env)

Create a `.env` file in the `backend/` directory with the following variables:

```env
# MongoDB connection URI
MONGO_URI=mongodb://127.0.0.1:27017/attendance-db

# Server port
PORT=5000

# JWT Secret (optional, for production)
JWT_SECRET=your_jwt_secret_key_here

# Node environment
NODE_ENV=development
```

**Environment Variables Explanation:**

| Variable | Description | Default | Example |
|----------|-------------|---------|---------|
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/attendance-db` | `mongodb+srv://user:pass@cluster.mongodb.net/attendance-db` |
| `PORT` | Express server port | `5000` | `3000`, `8000` |
| `JWT_SECRET` | Secret key for JWT signing (production) | - | `your-super-secret-key` |
| `NODE_ENV` | Node environment | `development` | `production`, `test` |

### Frontend (Environment not required)

The frontend runs on `http://localhost:5173` by default (Vite).

---

## 📦 Prerequisites

Before you begin, ensure you have installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - Comes with Node.js
- **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
  - For Windows: Install MongoDB Community Edition
  - For Linux: Use package manager or Docker
  - For macOS: Use Homebrew or Docker

**Verify installations:**

```bash
node --version      # v16.x.x or higher
npm --version       # 8.x.x or higher
mongod --version    # v4.4.x or higher
```

---

## 🚀 Setup Instructions

### Step 1: Clone the Repository

```bash
cd e:\
git clone <repository-url>
cd Attendance-companion
```

### Step 2: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file (if not exists)
# Add the following content:
# MONGO_URI=mongodb://127.0.0.1:27017/attendance-db
# PORT=5000

# (Optional) Seed the database with demo data
npm run seed
```

### Step 3: Setup Frontend

```bash
cd ../frontend

# Install dependencies
npm install

# Ensure MongoDB is running
# Then proceed to run the application
```

### Step 4: Verify MongoDB Connection

```bash
# Open a new terminal/PowerShell
# Start MongoDB (Windows)
net start MongoDB

# Or manually run mongod
mongod
```

---

## 🎮 How to Run

### Running the Backend

```bash
cd backend

# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

**Expected Output:**
```
Server running on port 5000
MongoDB connected
```

The backend API will be available at `http://localhost:5000`

### Running the Frontend

```bash
cd frontend

# Development mode
npm run dev

# Production build
npm run build

# Preview production build
npm preview
```

**Expected Output:**
```
  VITE v5.x.x  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

The frontend will be available at `http://localhost:5173`

### Running Both Simultaneously

**Option 1: Two Terminals**

Terminal 1 (Backend):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

**Option 2: Using concurrently (if installed)**

In the root directory, you can create a script:
```bash
npm run dev:all
```

### Running Tests (Frontend)

```bash
cd frontend

# Run tests once
npm test

# Run tests in watch mode
npm run test:watch
```

### Seeding Demo Data

```bash
cd backend
npm run seed
```

This populates MongoDB with sample users and attendance records.

---

## 🔌 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| POST | `/register` | Register new user | No |
| POST | `/login` | Login user (returns JWT) | No |

**Example Request:**
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"bob@tap.com","password":"password123"}'

# Response
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "...",
    "name": "Bob",
    "email": "bob@tap.com",
    "role": "employee"
  }
}
```

### Attendance Routes (`/api/attendance`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| POST | `/check-in` | Record check-in | Yes |
| POST | `/check-out` | Record check-out | Yes |
| GET | `/my-records` | Get user's attendance | Yes |
| GET | `/all` | Get all records (Manager) | Yes |
| GET | `/:date` | Get records by date | Yes |

**Example Request:**
```bash
# Check-in
curl -X POST http://localhost:5000/api/attendance/check-in \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json"
```

### Dashboard Routes (`/api/dashboard`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|----------------|
| GET | `/my-stats` | Get user stats | Yes |
| GET | `/team-stats` | Get team stats (Manager) | Yes |

---

## 📊 Database Schema

### User Collection

```javascript
{
  _id: ObjectId,
  name: String,           // Employee full name
  email: String,          // Unique email
  password: String,       // Hashed password (bcrypt)
  role: String,           // 'employee' or 'manager'
  employeeId: String,     // Unique employee ID
  department: String,     // Department name
  createdAt: Date         // Account creation date
}
```

**Example:**
```json
{
  "_id": "65abc123...",
  "name": "Vasanth Kumar",
  "email": "vasanth@company.com",
  "password": "$2b$10$...",
  "role": "employee",
  "employeeId": "EMP001",
  "department": "Engineering",
  "createdAt": "2024-01-15T10:30:00Z"
}
```

### Attendance Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId,       // Reference to User
  date: String,           // YYYY-MM-DD format
  events: [               // Multiple check-in/out events
    { type: 'in'|'out', time: Date },
    ...
  ],
  checkInTime: Date,      // First check-in (helper)
  checkOutTime: Date,     // Last check-out (helper)
  status: String,         // 'present', 'absent', 'late', 'half-day'
  totalHours: Number,     // Total working hours
  createdAt: Date         // Record creation date
}
```

**Example:**
```json
{
  "_id": "65abc456...",
  "userId": "65abc123...",
  "date": "2024-01-15",
  "events": [
    { "type": "in", "time": "2024-01-15T09:30:00Z" },
    { "type": "out", "time": "2024-01-15T17:45:00Z" }
  ],
  "checkInTime": "2024-01-15T09:30:00Z",
  "checkOutTime": "2024-01-15T17:45:00Z",
  "status": "present",
  "totalHours": 8.25,
  "createdAt": "2024-01-15T09:31:00Z"
}
```

---

## 👤 Demo Credentials

Use these credentials to test the application:

### Employee Login
- **Email:** `bob@tap.com`
- **Password:** `password123` 
- **Role:** Employee

### Manager Login
- **Email:** `vasanth.manager@tap.com`
- **Password:** `password123`
- **Role:** Manager

Both demo accounts are created when you run `npm run seed` in the backend.

---

## 🐛 Troubleshooting

### MongoDB Connection Issues

**Problem:** `MongoDB connection error`

**Solutions:**
1. Verify MongoDB is running:
   ```bash
   # Windows
   net start MongoDB
   
   # Or check Services (search "Services" in Windows)
   ```

2. Check MongoDB URI in `.env`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/attendance-db
   ```

3. For MongoDB Atlas (cloud):
   ```env
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/attendance-db
   ```

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solutions:**
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F

# Or change PORT in .env
PORT=3001
```

### Frontend Can't Connect to Backend

**Problem:** `Failed to fetch from http://localhost:5000`

**Solutions:**
1. Ensure backend is running: `npm run dev` in the `backend` directory
2. Check `api.ts` service has correct backend URL:
   ```typescript
   const API_BASE_URL = 'http://localhost:5000/api';
   ```
3. Check CORS is enabled in backend (`server.js` should have `app.use(cors())`)

### Dependencies Installation Error

**Problem:** `npm ERR! peer dep missing`

**Solutions:**
```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -r node_modules package-lock.json
npm install
```

### Node Version Mismatch

**Problem:** React or TypeScript errors

**Solutions:**
```bash
# Check Node version
node --version

# Upgrade Node.js if < v16
# Download from https://nodejs.org/ or use nvm

# Clear cache and reinstall
npm cache clean --force
npm install
```

---

## 📝 Additional Scripts

### Backend Scripts
```bash
npm run start      # Production server
npm run dev        # Development with hot reload
npm run seed       # Populate database with demo data
```

### Frontend Scripts
```bash
npm run dev        # Start dev server on :5173
npm run build      # Build for production
npm run build:dev  # Build in development mode
npm run preview    # Preview production build
npm run lint       # Check code quality with ESLint
npm run test       # Run tests once
npm run test:watch # Run tests in watch mode
```

---

## 🔒 Security Considerations

- **Passwords:** Hashed using bcrypt with salt rounds
- **Authentication:** JWT-based with token validation middleware
- **CORS:** Configured to allow frontend requests
- **Input Validation:** Should be added for production
- **Rate Limiting:** Consider adding for production
- **HTTPS:** Use HTTPS in production environments

---

## 📄 License

This project is provided as-is for educational and organizational use.

---

## ✉️ Support & Contributions

For issues, questions, or contributions, please refer to the project repository or contact the development team.

---

## 🎓 Learning Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [TypeScript Documentation](https://www.typescriptlang.org/)

---

**Last Updated:** February 2026  
**Version:** 1.0.0



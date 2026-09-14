# 🎓 CampusConnect — Campus Event Discovery & Management Platform

[![Node.js](https://img.shields.io/badge/Node.js-v20+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4.21-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-brightgreen.svg)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

> **"Discover. Register. Experience Campus."**  
> An end-to-end, production-ready campus event management platform built for university communities (inspired by collegiate ecosystems like **Netaji Subhas University of Technology - NSUT**).

---

## 🌟 Overview

**CampusConnect** eliminates scattered WhatsApp notices, messy Google Forms, and manual check-in queues across collegiate societies. It provides students with a high-performance discovery, search, and 1-click registration portal with digital QR passes, while equipping society organizers and campus administrators with real-time capacity control, attendee rosters, and interactive analytics.

---

## 🚀 Key Features

### 🎓 Student Experience
- **Interactive Landing & Discovery**: Hero section with quick metrics, category badges, and upcoming campus highlights.
- **Real-Time Search & Filtering**: Instant search across titles, organizers, and venues with multi-category filters (Hackathons, Workshops, Technical, Cultural, Sports, Seminars, Competitions) and date timeline filters.
- **Atomic 1-Click Registration**: Race-condition-safe seat reservations backed by atomic MongoDB conditional operations.
- **Prevention of Duplicate Registrations**: Database-level unique compound indexes (`user + event`) guarantee that a student cannot register twice.
- **Digital SVG QR Entry Passes**: Instant vector QR code tickets for offline display and venue check-ins.
- **Personalized Student Dashboard**: Overview of registered events, upcoming schedules, pass details, and cancellation workflows.
- **User Profile Management**: Update department, student roll ID, contact info, and bio.

### 🏛️ Organizer & Admin Suite
- **Management Dashboard & Analytics**: Real-time KPI metrics (Total Events, Active Registrations, Total Students, Overall Fill Rate), SVG Category Distribution bar charts, and capacity gauges.
- **Complete Event Lifecycle (CRUD)**: Create, edit, and delete events with validation rules (e.g. preventing capacity reduction below confirmed registrations).
- **Attendee Rosters & Live Check-in**: View registered participants by event, search attendee records, and toggle gate check-in status in real time.
- **Contact Inquiries**: Centralized inbox for student and society communications.

### 💎 Bonus Features Implemented
1. **Interactive Admin Analytics**: Pure SVG charts and fill-rate gauges without external charting libraries.
2. **Deterministic SVG QR Code Ticket Generator**: High-resolution vector ticketing matrix with boarding-pass layout.
3. **Persistent Dark / Light Mode**: Custom CSS tokens with `localStorage` state restoration.
4. **Zero-Config Embedded Database Fallback**: Auto-downloads and seeds in-memory MongoDB in dev if external URI is not configured, while seamlessly connecting to MongoDB Atlas in production.

---

## 🔑 Demo & Test Credentials

For fast evaluator testing, one-click quick fill buttons are available directly on the login page:

| Role | Email | Password | Student / Society ID |
| :--- | :--- | :--- | :--- |
| **👑 Campus Admin** | `admin@nsut.ac.in` | `Admin@123` | `ADMIN-2026` |
| **🏛️ Society Organizer** | `organizer@nsut.ac.in` | `Organizer@123` | `ORG-IEEE-01` |
| **👨‍🎓 Student 1** | `student@nsut.ac.in` | `Student@123` | `2024UCO1542` |
| **👩‍🎓 Student 2** | `riya.malhotra@nsut.ac.in` | `Student@123` | `2024UIT1089` |

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, React Router DOM v6, 100% Custom Vanilla CSS (Design tokens, CSS Variables, Flexbox/Grid, zero external UI libraries).
- **Backend**: Node.js, Express.js (REST API, ES Modules), Morgan, CORS.
- **Database**: MongoDB Atlas & Mongoose (Unique Compound Indexes, Aggregate Pipelines, Atomic operators).
- **Authentication**: Custom JWT (JSON Web Tokens) with `bcryptjs` password hashing (Strictly no 3rd-party auth dependencies).
- **Testing**: Automated integration test suite (`server/test-api.js`).

---

## 📁 Project Structure

```text
Campus_Connect/
├── client/                      # React Frontend (Vite)
│   ├── public/                  # Public assets
│   ├── src/
│   │   ├── components/          # Navbar, Footer, EventCard, Modal, QRCodeTicket, Charts
│   │   ├── context/             # AuthContext, ThemeContext, ToastContext
│   │   ├── pages/               # Landing, Events, EventDetails, Schedule, About, Contact,
│   │   │                        # Login, Signup, Dashboard, MyRegistrations, Profile,
│   │   │                        # AdminDashboard, AdminEvents, CreateEvent, EditEvent, Participants
│   │   ├── services/            # Centralized API service & Fetch interceptors
│   │   ├── styles/              # Design tokens, variables.css, global.css, components.css
│   │   ├── App.jsx              # Application router & protected routes
│   │   └── main.jsx             # React DOM root
│   ├── vercel.json              # Vercel SPA routing rewrite rules
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                      # Node.js + Express Backend
│   ├── config/                  # Database connection (Atlas + Memory Server fallback)
│   ├── controllers/             # authController, eventController, registrationController, analyticsController, contactController
│   ├── middleware/              # authMiddleware (JWT, roles), errorMiddleware
│   ├── models/                  # User.js, Event.js, Registration.js, ContactMessage.js
│   ├── routes/                  # authRoutes, eventRoutes, registrationRoutes, analyticsRoutes, contactRoutes
│   ├── seed/                    # Rich 12+ NSUT events, users, and registrations dataset
│   ├── test-api.js              # Automated backend integration test suite
│   ├── server.js                # Express app initialization & error handlers
│   └── package.json
│
├── render.yaml                  # Render deployment blueprint
├── .gitignore
├── package.json                 # Monorepo root scripts
├── walkthrough.md               # Pre-push verification & audit report
└── README.md                    # Project documentation
```

---

## ⚙️ Installation & Running Locally

### Prerequisites
- Node.js (v18.x or v20+)
- npm (v9+)

### Step 1: Clone Repository & Install Dependencies
```bash
# Clone the repository
git clone https://github.com/amulyaverse/CampusConnect.git
cd Campus_Connect

# Install all dependencies (root, server, and client)
npm run install:all
```

### Step 2: Configure Environment Variables
Copy `.env.example` in `server/` to `.env`:

```bash
# server/.env
PORT=5001
NODE_ENV=development
MONGODB_URI=
JWT_SECRET=<generate-a-secure-random-secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
*(Note: Leaving `MONGODB_URI` blank automatically boots the embedded zero-config MongoDB instance pre-seeded with all 12 events!)*

### Step 3: Run the Application
```bash
# Start both backend server (port 5001) and client (port 5173):
npm run dev
```

Visit the application at: **`http://localhost:5173`**

### Step 4: Run Automated Verification Tests
```bash
npm run test:api
# Or: cd server && node test-api.js
```

---

## 📡 REST API Reference

### Authentication (`/api/auth`)
- `POST /api/auth/signup` — Register new user account
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get profile of authenticated user
- `PUT /api/auth/profile` — Update user details

### Events (`/api/events`)
- `GET /api/events` — Discover events with search, category, and date filtering
- `GET /api/events/featured` — Get top featured events for homepage
- `GET /api/events/categories/summary` — Aggregate category counts
- `GET /api/events/schedule/timeline` — Get chronological timeline grouped by date
- `GET /api/events/:id` — Retrieve full event details
- `POST /api/events` — Create new event *(Admin / Organizer only)*
- `PUT /api/events/:id` — Update existing event *(Admin / Organizer only)*
- `DELETE /api/events/:id` — Delete event and registrations *(Admin / Organizer only)*

### Registrations (`/api/events/:id/register`, `/api/registrations`)
- `POST /api/events/:id/register` — Atomic 1-click registration
- `DELETE /api/events/:id/register` — Cancel registration and restore capacity
- `GET /api/registrations/my-registrations` — Get authenticated student passes
- `GET /api/events/:id/participants` — View participant roster *(Admin / Organizer only)*
- `PATCH /api/registrations/:id/checkin` — Toggle gate check-in status *(Admin / Organizer only)*

### Analytics & Contact (`/api/admin`, `/api/contact`)
- `GET /api/admin/analytics` — Platform KPI metrics and charts data *(Admin / Organizer only)*
- `POST /api/contact` — Submit student inquiry or society query

---

## 🔒 Security & Concurrency Design

1. **Atomic Capacity Reservation**: Registrations use conditional atomic increments (`findOneAndUpdate` with `$expr: { $lt: ['$registeredCount', '$capacity'] }`) to eliminate race conditions during high-demand hackathon launches.
2. **Database-Level Unique Compound Index**: A compound index on `{ user: 1, event: 1 }` with `{ unique: true }` ensures zero duplicate registrations at the database engine level.
3. **Password Hashing**: Passwords are salted and hashed using `bcryptjs` (10 rounds) before persistence; plain text passwords are never stored.
4. **Token Security**: Stateless JWT authentication with Bearer header verification and role-based route guard middleware.
5. **CORS Isolation**: Strict allowed origins including verified Vercel production domains and local development environments.

---

## 🚀 Production Deployment Guide

### 1. Database: MongoDB Atlas
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user with Read/Write privileges.
3. In **Network Access**, allow access from anywhere (`0.0.0.0/0`) for cloud hosting.
4. Copy your connection string: `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/campusconnect?retryWrites=true&w=majority`.

### 2. Backend: Render
1. Create a new **Web Service** on [Render](https://render.com) connected to `https://github.com/amulyaverse/CampusConnect`.
2. Configure settings:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
3. Add Environment Variables:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: `<Your MongoDB Atlas connection string>`
   - `JWT_SECRET`: `<Generate a 32+ character random string>`
   - `CLIENT_URL`: `https://<your-vercel-frontend-url>.vercel.app`
4. Deploy and verify health at: `https://<your-render-app>.onrender.com/api/health`.

### 3. Frontend: Vercel
1. Create a new project on [Vercel](https://vercel.com) from `https://github.com/amulyaverse/CampusConnect`.
2. Configure settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variable:
   - `VITE_API_URL`: `https://<your-render-app>.onrender.com`
4. Deploy. The included `client/vercel.json` ensures full SPA routing for all subroutes.

---

## 👨‍💻 Author

**Amulya Garg**  
*2nd Year B.Tech Student, Netaji Subhas University of Technology (NSUT)*  
*Applicant for NSUT IIF Tech Team*

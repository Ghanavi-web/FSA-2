# 📋 IT Department Event Booking System — Project Documentation

> **Institution:** Vel Tech University, Chennai, Tamil Nadu, India  
> **Department:** Information Technology  
> **Project Type:** Full-Stack Web Application (College Project)  
> **GitHub Repository:** https://github.com/Ghanavi-web/FSA-2

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Architecture](#3-project-architecture)
4. [Folder Structure](#4-folder-structure)
5. [Database Schema](#5-database-schema)
6. [Backend — API Reference](#6-backend--api-reference)
7. [Frontend — Pages & Components](#7-frontend--pages--components)
8. [Environment Configuration](#8-environment-configuration)
9. [How to Run the Project](#9-how-to-run-the-project)
10. [Key Features](#10-key-features)
11. [User Roles & Flows](#11-user-roles--flows)

---

## 1. Project Overview

The **IT Department Event Booking System** is a full-stack web application that allows students to browse, register, and book tickets for technical events organized by the Information Technology department at Vel Tech University. Faculty members (administrators) can manage events, view all bookings, and promote students to faculty status.

### Core Objectives
- Provide a digital platform for students to discover and book IT department events.
- Enable faculty to manage events and monitor registrations from a secure dashboard.
- Ensure secure student onboarding through email-based OTP verification.
- Generate scannable QR code digital tickets upon successful booking.

---

## 2. Technology Stack

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | Runtime | Server-side JavaScript |
| Express.js | ^5.2.1 | Web framework & REST API |
| MySQL2 | ^3.22.1 | Relational database driver |
| bcryptjs | ^3.0.3 | Password hashing |
| jsonwebtoken | ^9.0.3 | JWT-based authentication |
| Nodemailer | ^8.0.7 | Email OTP delivery via Gmail |
| dotenv | ^17.4.2 | Environment variable management |
| cors | ^2.8.6 | Cross-Origin Resource Sharing |

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | ^19.2.5 | UI framework |
| Vite | ^8.0.9 | Build tool & dev server |
| React Router DOM | ^7.14.1 | Client-side routing |
| React Leaflet | ^5.0.0 | Interactive venue map |
| Leaflet | ^1.9.4 | Map library (OpenStreetMap) |
| qrcode.react | ^4.2.0 | QR code ticket generation |
| Lucide React | ^1.14.0 | Icons (chatbot, send button) |

### Database
| Technology | Purpose |
|---|---|
| MySQL | Relational database (event_booking schema) |

---

## 3. Project Architecture

```
Browser (React + Vite)
        │
        │  HTTP REST API (JSON)
        ▼
Express.js Server (Node.js) — Port 5000
        │
        ├── JWT Authentication Middleware
        ├── Admin-only Middleware
        ├── OTP Store (In-Memory)
        ├── Nodemailer (Gmail SMTP)
        │
        ▼
MySQL Database (event_booking)
  ├── users
  ├── events
  └── bookings
```

The system follows a **client–server** architecture:
- The **React frontend** runs on Vite's dev server (default port 5173) and communicates with the backend via fetch API calls.
- The **Express backend** exposes a RESTful API at `http://localhost:5000`.
- The **MySQL database** is managed via a connection pool (`mysql2/promise`). Tables are created automatically on server startup via `initializeDb()`.

---

## 4. Folder Structure

```
Department Event2/
├── architecture_diagram.html      # Visual system architecture diagram
├── .gitignore
│
├── backend/
│   ├── .env                       # Environment variables (secret, never commit)
│   ├── server.js                  # Main Express server — all routes
│   ├── db.js                      # MySQL connection pool + auto-table creation
│   ├── createAdmin.js             # Standalone script to create an admin user
│   ├── seedEvents.js              # Standalone script to seed event data
│   ├── updateDept.js              # Utility script to update department names
│   ├── package.json               # Backend dependencies
│   └── models/
│       ├── Event.js               # Mongoose schema (legacy/reference only)
│       └── Booking.js             # Mongoose schema (legacy/reference only)
│
└── frontend/
    ├── index.html                 # App entry point HTML
    ├── vite.config.js             # Vite configuration
    ├── package.json               # Frontend dependencies
    ├── eslint.config.js           # ESLint rules
    └── src/
        ├── main.jsx               # React DOM root render
        ├── App.jsx                # Root component — routing & auth state
        ├── App.css                # App-level styles
        ├── index.css              # Global CSS variables & design tokens
        ├── assets/                # Static assets (images, etc.)
        ├── components/
        │   ├── BookingForm.jsx    # Ticket booking form + QR ticket display
        │   ├── Chatbot.jsx        # Floating FAQ chatbot widget
        │   ├── EventDetails.jsx   # Event detail display component
        │   └── EventMap.jsx       # Leaflet interactive venue map
        └── pages/
            ├── IndexPage.jsx      # Home — event listing & booking modal
            ├── LoginPage.jsx      # Student login + OTP-based signup (tabbed)
            ├── RegisterPage.jsx   # Standalone student registration (legacy)
            ├── AdminPage.jsx      # Faculty dashboard (bookings/users/events)
            └── AdminLoginPage.jsx # Faculty login + create faculty account
```

---

## 5. Database Schema

The database is named `event_booking`. All tables are created automatically by `db.js` on first server startup.

### `users` Table
```sql
CREATE TABLE users (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(255) NOT NULL,
  email     VARCHAR(255) UNIQUE NOT NULL,
  password  VARCHAR(255) NOT NULL,       -- bcrypt hashed
  isAdmin   BOOLEAN NOT NULL DEFAULT FALSE
);
```

### `events` Table
```sql
CREATE TABLE events (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  name             VARCHAR(255) NOT NULL,
  department       VARCHAR(255) NOT NULL,
  date             VARCHAR(255) NOT NULL,
  venue            VARCHAR(255) NOT NULL,
  price            DECIMAL(10,2) NOT NULL,
  availableTickets INT NOT NULL
);
```

### `bookings` Table
```sql
CREATE TABLE bookings (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  userId        INT NOT NULL,
  eventId       INT NOT NULL,
  ticketsBooked INT NOT NULL,
  totalAmount   DECIMAL(10,2) NOT NULL,
  department    VARCHAR(255),
  FOREIGN KEY (userId)  REFERENCES users(id),
  FOREIGN KEY (eventId) REFERENCES events(id)
);
```

### Seed Data
On the first startup, if the `events` table is empty, one default event is inserted:
- **Name:** Annual Tech Symposium
- **Department:** Computer Science
- **Venue:** Main Auditorium
- **Price:** $50.00
- **Available Tickets:** 100

---

## 6. Backend — API Reference

**Base URL:** `http://localhost:5000`

All protected routes require the HTTP header:
```
Authorization: Bearer <JWT_TOKEN>
```

---

### Authentication Routes

#### `POST /send-otp`
Generates a 6-digit OTP and emails it to the student during registration.

**Request Body:**
```json
{ "email": "student@example.com" }
```
**Success Response (200):**
```json
{ "message": "OTP sent successfully. Please check your email." }
```
**Error (400):** Email already registered.

**Notes:** OTP is stored in memory with a 10-minute expiry. The email is styled with the IT Department branding.

---

#### `POST /verify-otp`
Verifies the OTP entered by the student.

**Request Body:**
```json
{ "email": "student@example.com", "otp": "123456" }
```
**Success Response (200):**
```json
{ "message": "OTP verified successfully." }
```
**Errors:** OTP not found, OTP expired, invalid OTP.

---

#### `POST /register`
Registers a new student account. Should be called **after** OTP is verified.

**Request Body:**
```json
{ "name": "John Doe", "email": "student@example.com", "password": "SecurePass123" }
```
**Success Response (201):**
```json
{ "message": "Student registered successfully!", "userId": 5 }
```

---

#### `POST /login`
Authenticates a student or faculty member and returns a JWT token.

**Request Body:**
```json
{ "email": "user@example.com", "password": "password123" }
```
**Success Response (200):**
```json
{
  "message": "Login successful",
  "token": "<JWT>",
  "user": { "id": 1, "name": "John Doe", "email": "user@example.com", "isAdmin": false }
}
```

---

### Event Routes (Public)

#### `GET /event`
Returns the first event in the database.

**Success Response (200):** Single event object.

---

#### `GET /events`
Returns all events, ordered by date ascending.

**Success Response (200):**
```json
[
  {
    "id": 1,
    "name": "Annual Tech Symposium",
    "department": "Computer Science",
    "date": "2026-05-11T...",
    "venue": "Main Auditorium",
    "price": "50.00",
    "availableTickets": 98
  }
]
```

---

### Booking Routes (Protected — Student)

#### `POST /book`
Books tickets for an event. Requires a valid JWT.

**Request Body:**
```json
{
  "department": "Information Technology",
  "ticketsBooked": 2,
  "eventId": 1
}
```
**Success Response (201):**
```json
{
  "message": "Booking successful",
  "booking": {
    "id": 12,
    "name": "John Doe",
    "email": "john@example.com",
    "department": "Information Technology",
    "ticketsBooked": 2,
    "totalAmount": 100,
    "eventId": 1
  }
}
```

**Notes:**
- Uses a **MySQL transaction** — rolls back on failure.
- Decrements `availableTickets` atomically.
- Validates ticket count against available seats.

---

### Admin Routes (Protected — Faculty Only)

All admin routes require both `authenticateToken` and `isAdminMiddleware`.

#### `GET /admin/bookings`
Returns all bookings joined with user and event data.

**Response:** Array of `{ id, name, email, eventName, ticketsBooked, totalAmount }`.

---

#### `GET /admin/users`
Returns all registered users.

**Response:** Array of `{ id, name, email, isAdmin }`.

---

#### `GET /admin/events`
Returns all events.

---

#### `PUT /admin/events/:id`
Updates an event's details.

**Request Body:**
```json
{
  "name": "Updated Name",
  "department": "IT",
  "date": "2026-06-15",
  "venue": "New Venue",
  "price": 75,
  "availableTickets": 150
}
```

---

#### `PATCH /admin/users/:id/promote`
Promotes a student to faculty (sets `isAdmin = TRUE`).

---

#### `POST /admin/setup`
Creates a new faculty account or promotes an existing user. This route is **public** (no auth required) and is meant for initial setup.

**Request Body:**
```json
{ "name": "Prof. Jane Smith", "email": "prof@example.com", "password": "SecurePass" }
```

---

## 7. Frontend — Pages & Components

### `App.jsx` — Root Component
- Manages global authentication state (`user`, `token`) using `useState` and `localStorage`.
- Provides `handleLogin` and `handleLogout` functions passed as props.
- Configures React Router with the following routes:

| Path | Component | Access |
|---|---|---|
| `/` | `IndexPage` | Public |
| `/login` | `LoginPage` | Public (redirects if logged in) |
| `/register` | Redirects to `/login` | — |
| `/admin/login` | `AdminLoginPage` | Public (redirects if admin) |
| `/admin` | `AdminPage` | Faculty only |

- Renders the global `<Chatbot />` widget on all pages.
- Navigation header shows Login/Faculty links when logged out, or Welcome + Logout when logged in.

---

### Pages

#### `IndexPage.jsx` — Home / Event Listing
- Fetches all events from `GET /events` on mount.
- Displays events as styled cards in a responsive CSS grid.
- Each card shows: event name, department badge, date, venue, price, and available seats.
- Sold-out events disable the Register button.
- **Search bar** filters events by name or department.
- Clicking "Register →" on a card opens the **Booking Modal** (conditional render):
  - Shows an event summary card with the `EventMap` venue map.
  - If logged in: renders `BookingForm`.
  - If not logged in: shows login/signup prompt buttons.

---

#### `LoginPage.jsx` — Student Login & Sign-Up
A single tabbed page with two modes:

**Login Tab:**
- Email + Password fields.
- Calls `POST /login`, stores token in `localStorage`, redirects to home.

**Sign-Up Tab (2-Step OTP Flow):**

*Step 1 — Registration Details:*
- Fields: Full Name, Email, Password, Confirm Password.
- Live password strength indicator (5-segment color bar: Too short → Very strong).
- Password show/hide toggle.
- Confirm password match indicator (✅/❌).
- On submit: calls `POST /send-otp`. On success → moves to Step 2.

*Step 2 — OTP Verification:*
- Input for 6-digit OTP sent to student's email.
- On submit: calls `POST /verify-otp`, then `POST /register`, then auto-logs in via `POST /login`.

---

#### `AdminLoginPage.jsx` — Faculty Portal
A tabbed page with two modes:

**Login Tab:**
- Email + Password. Calls `POST /login`.
- Checks `data.user.isAdmin` — rejects non-faculty with an error message.

**Create Faculty Tab:**
- Full Name, Email, Password, Confirm Password.
- Calls `POST /admin/setup` to create or promote to faculty.
- Auto-logs in and redirects to `/admin` on success.

---

#### `AdminPage.jsx` — Faculty Dashboard
Protected page (renders `null` if not admin). Has three tabs:

**Bookings Tab:**
- Table showing all bookings: `#`, Name, Email, Event, Tickets, Total Amount.
- Rows have hover highlight effect.

**Students Tab:**
- Table of all registered users: `#`, Name, Email, Role (Faculty/Student badge), Actions.
- "Make Faculty" button promotes a student to faculty via `PATCH /admin/users/:id/promote`.

**Events Tab:**
- Lists all events with name, department, venue, price, and tickets left.
- "Edit" button switches to inline **Edit Event form**.
- Edit form allows updating: Event Name, Department, Venue, Date, Price, Available Tickets.
- Saves via `PUT /admin/events/:id`.

---

### Components

#### `BookingForm.jsx` — Ticket Booking Form
**Props:** `event`, `user`, `onSuccess`

**Form Fields:**
| Field | Type | Validation |
|---|---|---|
| Name | text | Required |
| Email ID | email | Required, regex format check |
| Department | text | Required |
| Number of Tickets | number | ≥1, ≤ availableTickets |

**Submission Flow:**
1. Validates all fields client-side.
2. Sends `POST /book` with JWT Authorization header.
3. On success → shows **Digital QR Ticket** card.

**QR Ticket Display:**
- Generates a QR code from `{ id, event, name, tickets }` JSON using `QRCodeSVG`.
- Displays booking confirmation: Name, Event, Tickets booked, Total paid.
- QR error correction level: **H** (High — 30% damage tolerance).
- "Book Another Ticket" button resets the form.

---

#### `Chatbot.jsx` — Floating FAQ Assistant
- Fixed-position floating button (bottom-right corner).
- Clicking opens a 350×450px chat window with animated slide-in.
- Keyword-based bot responses covering:
  - **book / register / ticket** → How to book a ticket
  - **events / what** → Types of IT events available
  - **faculty / admin** → How faculty access works
  - **otp** → Explanation of OTP verification
  - **hi / hello** → Greeting
  - Default fallback response
- Bot responds after a 600ms simulated delay.
- Chat auto-scrolls to the latest message.

---

#### `EventMap.jsx` — Interactive Venue Map
**Props:** `venue` (string label for the popup)

- Uses **React Leaflet** with **OpenStreetMap** tiles.
- Fixed coordinates: **Vel Tech University** `[13.0490, 80.1549]`.
- Zoom level 16 (street-level view). Scroll-wheel zoom disabled.
- Shows a marker with a popup: 🎓 Vel Tech University, venue name, Chennai.
- Fixes the known React-Leaflet default marker icon issue.

---

#### `EventDetails.jsx` — Event Detail Component
A smaller display component for showing event metadata (name, department, date, venue, price, available tickets).

---

## 8. Environment Configuration

The backend uses a `.env` file at `backend/.env`. **Never commit this file to version control.**

```env
PORT=5000
JWT_SECRET=super_secret_jwt_key_123

# Email OTP Settings
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
```

### How to Get a Gmail App Password
1. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
2. Select App: **Mail**, Device: **Windows Computer**
3. Copy the 16-character password into `EMAIL_PASS`.

> ⚠️ **Security Note:** The `JWT_SECRET` should be changed to a long, random string in production. Do not use the default value.

---

## 9. How to Run the Project

### Prerequisites
- Node.js (v18+)
- MySQL Server (running locally)
- A Gmail account with App Passwords enabled

### Step 1 — Database Setup
Ensure MySQL is running. The database and all tables are created **automatically** by the server on first startup. No manual SQL setup is required.

### Step 2 — Backend Setup
```powershell
# Navigate to backend
cd "C:\Users\ghana\Documents\Department Event2\backend"

# Install dependencies (only needed once)
npm install

# Configure environment (edit .env with your credentials)
# Then start the server:
node server.js
```
The server will print:
```
MySQL Database initialized and connected.
Server running on port 5000
```

### Step 3 — Frontend Setup
```powershell
# In a new terminal, navigate to frontend
cd "C:\Users\ghana\Documents\Department Event2\frontend"

# Install dependencies (only needed once)
npm install

# Start the development server
npm run dev
```
The app will be available at: **http://localhost:5173**

### Step 4 — Create First Faculty Account
1. Navigate to `http://localhost:5173/admin/login`
2. Click the **"Create Faculty"** tab
3. Fill in the name, email, and password
4. Click "Create Faculty Account" — you'll be logged in automatically

---

## 10. Key Features

| Feature | Description |
|---|---|
| **OTP Email Verification** | 6-digit OTP sent via Gmail; 10-minute expiry; stored in memory |
| **JWT Authentication** | 1-hour token expiry; stored in `localStorage`; sent as Bearer token |
| **Password Hashing** | bcrypt with salt rounds (10) |
| **Transactional Booking** | MySQL transaction ensures atomicity; rolls back on failure |
| **Real-time Seat Tracking** | Available tickets update in UI after each booking |
| **QR Code Tickets** | SVG QR code generated client-side using booking metadata |
| **Interactive Map** | Leaflet OpenStreetMap pinned to Vel Tech University |
| **FAQ Chatbot** | Keyword-based floating chat assistant |
| **Password Strength Meter** | 5-segment visual indicator during signup |
| **Admin Dashboard** | View bookings, manage students & events, promote users |
| **Event Search** | Real-time filter by event name or department |
| **Responsive Design** | Dark theme with CSS variables; mobile-friendly layout |

---

## 11. User Roles & Flows

### Student Flow
```
Visit Site → Browse Events → Search/Filter
    → Click "Register →" on an Event
        → Not Logged In? → Click "Student Login" → /login
        → Logged In? → Fill BookingForm → Submit
            → OTP Verification (during sign-up only)
            → Booking Confirmed → View QR Code Ticket
```

### Faculty Flow
```
Visit /admin/login → Login with Faculty credentials
    → Faculty Dashboard (/admin)
        ├── Bookings Tab  → View all student bookings
        ├── Students Tab  → View all users, promote to Faculty
        └── Events Tab    → View & edit event details
```

### Sign-Up Flow (OTP)
```
/login → "Student Sign Up" tab
    Step 1: Enter Name, Email, Password, Confirm Password
        → Click "Send OTP to Email →"
        → Backend sends OTP via Gmail (10 min expiry)
    Step 2: Enter 6-digit OTP from email
        → Click "Verify & Create Account"
        → OTP verified → Account created → Auto-logged in → Home
```

---

*Documentation generated: May 2026*  
*Project: IT Department Event Booking System — Vel Tech University*

# 🔐 SecureTrack — Secure Incident Reporting & Threat Tracking System

A full-stack cybersecurity web application built for the Secure Software Design course.
It allows users to report security incidents and administrators to review, track, and manage them.

---

## 👥 Team
- Muhammad Yaseen
- Moeez Azhar
- Ijaz Ahmad

---

## 🚀 Features

### User Side
- Register and login securely
- Report cybersecurity incidents (Phishing, Malware, Brute Force, etc.)
- View incident history with status updates
- See admin investigation notes on incidents

### Admin Side
- View all reported incidents
- Update incident status (Open → Under Review → Resolved → Closed)
- Add investigation notes
- Full incident lifecycle management

---

## 🛡️ Security Features (OWASP Based)

| Security Feature | Implementation |
|-----------------|----------------|
| Password Hashing | bcrypt (salt rounds: 10) |
| JWT Authentication | jsonwebtoken (7 day expiry) |
| Role Based Access Control | Admin/User roles enforced on all routes |
| Input Validation | Server-side validation on all endpoints |
| SQL Injection Protection | Prisma ORM (parameterized queries) |
| Rate Limiting | express-rate-limit (10 req/min on auth) |
| Audit Logging | All actions logged to database |

---

## 🏗️ Tech Stack

### Frontend
- React (Vite)
- React Router DOM
- Axios

### Backend
- Node.js
- Express.js
- JWT, bcryptjs
- express-rate-limit
- express-validator

### Database
- MySQL
- Prisma ORM

---

## 📁 Project Structure

secure-incident-tracker/
├── client/                 # React Frontend
│   └── src/
│       ├── pages/          # Login, Register, Dashboard, AdminDashboard
│       ├── context/        # AuthContext (JWT management)
│       └── api.js          # Axios instance
└── server/                 # Node.js Backend
├── controllers/        # Auth & Incident logic
├── middleware/         # JWT & RBAC middleware
├── routes/             # API routes
├── config/             # Prisma client
└── prisma/             # Database schema & migrations

---

## 🗄️ Database Schema

- **Users** — id, name, email, password (hashed), role (USER/ADMIN)
- **Incidents** — id, title, description, category, severity, status, userId
- **InvestigationNotes** — id, content, incidentId
- **AuditLogs** — id, action, userId, details, createdAt

---

## ⚙️ How to Run Locally

### Prerequisites
- Node.js
- MySQL
- Git

### Backend Setup
```bash
cd server
npm install
# Create .env file with:
# DATABASE_URL="mysql://root:yourpassword@localhost:3306/incident_tracker"
# JWT_SECRET="supersecretkey123"
# PORT=5000
npx prisma migrate dev
npm run dev
```

### Frontend Setup
```bash
cd client
npm install
npm run dev
```

### Default Admin Account
- Email: admin@securetrack.com
- Password: admin1234

---

## 🔗 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login and get JWT token |

### Incidents
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/incidents | Report incident | User |
| GET | /api/incidents/my | Get my incidents | User |
| GET | /api/incidents/all | Get all incidents | Admin |
| PUT | /api/incidents/:id | Update status | Admin |
| POST | /api/incidents/:id/notes | Add note | Admin |

---

## 📚 Learning Outcomes
- Full-stack development workflow
- REST API design
- Database modeling with Prisma
- JWT-based authentication
- OWASP security practices
- Role-based access control

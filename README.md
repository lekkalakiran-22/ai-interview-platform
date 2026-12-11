# AI Interview Preparation Platform

A full-stack MERN + Groq AI SaaS platform designed to help software engineering candidates prepare for technical interviews with adaptive AI question generation, per-question answer practice, full-session scoring, privacy-first browser camera monitoring, ATS resume analysis, downloadable PDF/certificate reports, and an administrative management portal.

---

## Live Application & Repository

- **Live Frontend (Vercel):** [https://ai-interview-platform-smoky-pi.vercel.app/](https://ai-interview-platform-smoky-pi.vercel.app/)
- **GitHub Repository:** [https://github.com/lekkalakiran-22/ai-interview-platform](https://github.com/lekkalakiran-22/ai-interview-platform)

---

## Screenshots

> Add captured application screenshots under `docs/screenshots/` (or another asset path) and replace the placeholders below.

| Screen | Preview |
| :--- | :--- |
| **Login & Try Demo** | `![Login Page](placeholder-login-screenshot.png)` |
| **Candidate Dashboard & Analytics** | `![Candidate Dashboard](placeholder-dashboard-screenshot.png)` |
| **Interview Setup & Calibration** | `![Interview Setup](placeholder-interview-setup-screenshot.png)` |
| **Interview Session, Answer Practice & Camera Monitor** | `![Interview Session](placeholder-interview-session-screenshot.png)` |
| **AI Evaluation Results, PDF & Certificate** | `![Result Page](placeholder-result-screenshot.png)` |
| **Session History & Breakdown Modal** | `![Session History](placeholder-history-screenshot.png)` |
| **ATS Resume Analyzer** | `![Resume Analyzer](placeholder-resume-analyzer-screenshot.png)` |
| **Admin Portal & Telemetry Details** | `![Admin Portal](placeholder-admin-portal-screenshot.png)` |

---

## Key Features

- **Authentication & Demo Experience**:
  - Candidate registration, login, persistent JWT sessions, and a backend-controlled **Try Demo** login (`POST /api/auth/demo`) with read-only restrictions on profile mutations and blocked access to admin endpoints.
- **Configurable AI Mock Interviews**:
  - Supports **9 technical tracks** (`React`, `Node.js`, `MERN`, `Full Stack Developer`, `Python`, `Java`, `SQL`, `DSA`, `DevOps`), **3 difficulty levels** (`Easy`, `Medium`, `Hard`), and **4 question counts** (`5`, `10`, `15`, `20`) generated dynamically via Groq Cloud.
- **Per-Question Answer Practice**:
  - Candidates can evaluate individual answers directly during an interview session (`POST /api/evaluation/answer`) and receive immediate structured feedback: a `0–10` score, strengths, actionable improvements, and an overall feedback summary, automatically updating the session's `averagePracticeScore`.
- **Full-Session Evaluation & Exportable Reports**:
  - End-of-session Groq evaluation computes Overall, Technical, and Communication scores (`0–100%`), strengths, weaknesses, and detailed synthesis, paired with one-click **PDF Diagnostic Reports** (`jsPDF` / `jspdf-autotable`) and **Completion Certificates**.
- **Session History & Detailed Breakdown**:
  - Searchable, filterable, and sortable session archive (`/history`) showing role, technology focus, difficulty, date, question count, and average evaluation score, with a full per-question breakdown modal loaded from MongoDB (`GET /api/history/:id`).
- **Privacy-First Camera Session Monitoring**:
  - Optional browser-local face presence detection (Native `FaceDetector` API → Lazy Pico.js detector → Skin-chrominance fallback) running every `600ms` with debounced events (`FACE_DETECTED`, `FACE_NOT_DETECTED`, `MULTIPLE_FACES`).
  - Zero raw video, audio, or image frames are recorded or transmitted to the backend or Groq; only observational metadata is saved, and monitoring never penalizes interview scores.
- **Candidate Analytics Dashboard**:
  - Displays real backend-computed KPIs (total interviews, average/technical/communication/best scores, active streak), performance trend charts, skill competency breakdown, weekly activity, and recent sessions.
- **ATS Resume Analyzer**:
  - Parses uploaded `PDF`, `DOC`, and `DOCX` resumes using `pdf-parse` and `mammoth`, returning ATS compatibility score, role match, detected/missing skills, strengths, weaknesses, improvements, and recommended projects/certifications.
- **Admin Portal**:
  - Dedicated admin authentication and management suite for platform analytics, user search/block/unblock/delete operations, interview transcript & monitoring telemetry inspection, resume report inspection, and admin profile/password updates.

---

## Technology Stack

### Frontend
- **Core:** React 19, Vite 8, React Router DOM 7
- **HTTP Client:** Axios (with JWT interceptor and delayed wake-up notice handling)
- **Visualization & UI:** Recharts, Framer Motion, React Icons, React Hot Toast
- **Export & Certificates:** `jsPDF`, `jspdf-autotable`, `html2canvas`
- **Linting:** ESLint 10 (`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

### Backend
- **Runtime & Framework:** Node.js, Express 5
- **Database & ODM:** MongoDB, Mongoose 9
- **AI Integration:** Groq SDK (`groq-sdk`, default model `openai/gpt-oss-120b` configurable via `GROQ_MODEL`)
- **Authentication & Security:** `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `express-validator`
- **File Uploads & Resume Parsing:** `multer`, `pdf-parse`, `mammoth`

---

## Application Architecture

```text
+-----------------------------------------------------------------------------+
|                         FRONTEND (React 19 + Vite SPA)                      |
|  - Auth & Context Providers (AuthContext, InterviewContext)                 |
|  - Candidate Views (Dashboard, Interview, InterviewSession, Result, History)|
|  - Resume Analyzer, Profile, Admin Portal                                   |
|  - Local Browser Face Detection (Offscreen Canvas, Zero Video Upload)       |
+--------------------------------------+--------------------------------------+
                                       | HTTPS REST API (JWT Bearer Token)
                                       v
+-----------------------------------------------------------------------------+
|                       BACKEND API (Node.js + Express 5)                     |
|  - config/      : env validation, singleton MongoDB connectDB, CORS policy  |
|  - middleware/  : JWT auth, adminOnly, rateLimiter, validators, sanitize,   |
|                   Multer upload handlers, centralized 404 & errorHandler    |
|  - routes/      : index.js + domain route modules (/api/*)                  |
|  - controllers/ : request validation orchestration & response formatting    |
|  - services/    : aiService.js (strict JSON parsing) + groqPrompts.js       |
|  - models/      : User, Interview, Resume Mongoose schemas                  |
+-------------------+-------------------------------------+-------------------+
                    |                                     |
                    v                                     v
+-----------------------------------+   +-------------------------------------+
|        MongoDB (Mongoose 9)       |   |             Groq Cloud API          |
|  - users, interviews, resumes     |   |  - Strict JSON response_format      |
|  - Monitoring metadata & scores   |   |  - Question Gen, Answer/Session Eval|
+-----------------------------------+   +-------------------------------------+
```

---

## Folder Structure

```text
ai-interview-platform/
├── public/
│   ├── models/
│   │   └── facefinder              # Pico.js local face detection cascade model
│   ├── _redirects                  # Netlify/Cloudflare SPA fallback rule
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── admin/
│   │   ├── components/             # AdminLayout, AdminNavbar, Adminsidebar, charts & widgets
│   │   └── pages/                  # AdminLogin, AdminDashboard, Users, Interviews, InterviewDetails,
│   │                               # ResumeReports, ResumeDetails, Analytics, AdminProfile
│   ├── api/
│   │   ├── axios.js                # Candidate Axios instance & error helpers
│   │   └── adminAxios.js           # Admin Axios instance
│   ├── assets/                     # Static UI SVGs & graphics
│   ├── components/
│   │   ├── interview/
│   │   │   └── CameraMonitorPanel.jsx
│   │   ├── ui/                     # Reusable design system (Badge, Button, Card, EmptyState,
│   │   │                           # Modal, ScoreGauge, Skeleton)
│   │   └── ...                     # Navbar, ProtectedRoute, AdminProtectedRoute, Dashboard widgets
│   ├── context/                    # AuthContext, InterviewContext, useAuth, useInterview
│   ├── hooks/
│   │   └── useCameraMonitoring.js  # MediaDevices lifecycle & debounced face-monitoring state
│   ├── pages/                      # Login, Register, Dashboard, Interview, InterviewSession,
│   │                               # Result, History, Profile, ResumeAnalyzer
│   ├── services/
│   │   ├── faceDetectionService.js # 3-tier local face detection engine
│   │   └── picoDetector.js         # Lazy local Pico.js wrapper
│   ├── utils/
│   │   └── generateCertificate.js  # Completion certificate generator
│   ├── App.jsx                     # Frontend route definitions
│   ├── App.css
│   ├── Admin.css
│   ├── index.css
│   └── main.jsx
├── server/
│   ├── config/
│   │   ├── cors.js                 # Production & local origin allowlist
│   │   ├── db.js                   # Singleton MongoDB connection manager
│   │   └── env.js                  # Required environment variable validation
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   ├── evaluationController.js
│   │   ├── historyController.js
│   │   ├── interviewController.js
│   │   ├── profileController.js
│   │   └── resumeController.js
│   ├── middleware/
│   │   ├── adminMiddleware.js
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js      # Centralized notFound (404) & errorHandler
│   │   ├── rateLimiter.js          # apiLimiter, authLimiter, aiLimiter
│   │   ├── sanitize.js             # Express 5 NoSQL & prototype pollution sanitizer
│   │   ├── upload.js               # Profile avatar Multer config
│   │   ├── uploadResume.js         # Resume Multer config (PDF/DOC/DOCX)
│   │   └── validators.js           # express-validator schemas
│   ├── models/
│   │   ├── Interview.js
│   │   ├── resume.js
│   │   └── user.js
│   ├── routes/
│   │   ├── index.js                # Central API router mounted at /api
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── evaluationRoutes.js
│   │   ├── historyRoutes.js
│   │   ├── interviewRoutes.js
│   │   ├── profileRoutes.js
│   │   └── resumeRoutes.js
│   ├── services/
│   │   ├── aiService.js            # Groq client orchestration & strict JSON validation
│   │   └── groqPrompts.js          # Reusable system & prompt templates
│   ├── utils/
│   │   └── generateToken.js        # Shared JWT signing helper
│   ├── .env.example
│   ├── package.json
│   └── server.js                   # Express server entry point
├── .env.example
├── eslint.config.js
├── index.html
├── package.json
├── vercel.json                     # Vercel SPA rewrite configuration
└── vite.config.js
```

---

## API Endpoint Documentation

All `/api/*` endpoints are rate-limited (`apiLimiter`), with stricter limits on auth routes (`authLimiter`) and Groq-powered endpoints (`aiLimiter`). Protected routes require `Authorization: Bearer <token>`.

### Health Check
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Returns `{ success: true, message: "AI Interview Platform API Running" }` |

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new candidate account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate a candidate user and issue a JWT |
| `POST` | `/api/auth/demo` | Public | Start a backend-controlled read-only demo session (`demo@prepai.dev`) |
| `GET` | `/api/auth/profile` | Candidate JWT | Restore the currently authenticated user's profile |

### Interview Management (`/api/interview`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/interview/start` | Candidate JWT | Generate `5`/`10`/`15`/`20` Groq questions (`role`, `technology`, `difficulty`, `questions`) and create session |
| `POST` | `/api/interview/save` | Candidate JWT | Save or update evaluation scores and feedback on an owned session |
| `GET` | `/api/interview` | Candidate JWT | List all interviews owned by the authenticated user |
| `GET` | `/api/interview/:id` | Owner / Admin JWT | Fetch a single interview session (demo users restricted to own sessions) |
| `DELETE` | `/api/interview/:id` | Owner JWT | Delete an owned interview session |

### AI Evaluation (`/api/evaluation`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/evaluation` | Candidate JWT | Evaluate all submitted answers via Groq, persist result & optional monitoring metadata |
| `POST` | `/api/evaluation/answer` | Candidate JWT | Evaluate a single practice answer via Groq (`score` 0–10, `strengths`, `improvements`, `overallFeedback`) and save to session |

### Session History (`/api/history`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/history` | Candidate JWT | List user's sessions with `role`, `technology`, `difficulty`, `createdAt`, `questionCount`, and `averagePracticeScore` |
| `GET` | `/api/history/:id` | Owner JWT | Fetch full session breakdown (`questions`, `answer`, `score`, `strengths`, `improvements`, `feedback`) |

### Dashboard (`/api/dashboard`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | Candidate JWT | Fetch real KPI analytics, chart series, skill progress, weekly activity, streak, and recent interviews |

### Candidate Profile (`/api/profile`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/profile` | Candidate JWT | Get authenticated user's profile |
| `PUT` | `/api/profile` | Candidate JWT | Update user `name` (blocked for demo users) |
| `POST` | `/api/profile/upload` | Candidate JWT | Upload avatar image (`multipart/form-data`, field `image`, max 2MB JPG/JPEG/PNG) |

### Resume Analyzer (`/api/resume`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/resume/analyze` | Candidate JWT | Upload `PDF`/`DOC`/`DOCX` (`multipart/form-data`, field `resume`, max 10MB) and analyze via Groq |

### Admin Portal (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/login` | Public | Authenticate an administrator (`isAdmin: true`, non-demo) |
| `GET` | `/api/admin/dashboard` | Admin JWT | Get counts for users, blocked users, interviews, and resumes |
| `GET` | `/api/admin/users` | Admin JWT | List all non-admin users (passwords excluded) |
| `GET` | `/api/admin/users/search` | Admin JWT | Search non-admin users by `keyword` query param |
| `GET` | `/api/admin/users/:id` | Admin JWT | Get user details with their interviews and resumes |
| `PUT` | `/api/admin/users/:id/block` | Admin JWT | Block a non-admin user |
| `PUT` | `/api/admin/users/:id/unblock` | Admin JWT | Unblock a user |
| `DELETE` | `/api/admin/users/:id` | Admin JWT | Delete a non-admin user |
| `GET` | `/api/admin/interviews` | Admin JWT | List all platform interviews populated with user name/email |
| `GET` | `/api/admin/interviews/:id` | Admin JWT | Inspect full interview transcript and monitoring telemetry |
| `DELETE` | `/api/admin/interviews/:id` | Admin JWT | Delete an interview record |
| `GET` | `/api/admin/resumes` | Admin JWT | List all analyzed resume reports |
| `GET` | `/api/admin/resumes/:id` | Admin JWT | Inspect a single resume analysis report |
| `DELETE` | `/api/admin/resumes/:id` | Admin JWT | Delete a resume analysis report |
| `GET` | `/api/admin/analytics` | Admin JWT | Get aggregate user, interview, resume, average score, and average ATS score metrics |
| `GET` | `/api/admin/profile` | Admin JWT | Get logged-in admin profile |
| `PUT` | `/api/admin/profile` | Admin JWT | Update admin `name` and/or `email` |
| `PUT` | `/api/admin/change-password` | Admin JWT | Verify `currentPassword` and update admin `newPassword` |

---

## Installation & Setup

### Prerequisites
- **Node.js** `>= 18.x` (tested on Node `v22.23.2`)
- **npm** `>= 9.x`
- **MongoDB** (MongoDB Atlas URI or local MongoDB instance)
- **Groq API Key** from [console.groq.com](https://console.groq.com)

### Clone the Repository

```bash
git clone https://github.com/lekkalakiran-22/ai-interview-platform.git
cd ai-interview-platform
```

### Frontend Installation

```bash
# From the repository root (ai-interview-platform/)
npm install
```

### Backend Installation

```bash
# From the repository root
cd server
npm install
```

---

## Environment Variable Configuration

### 1. Root Frontend `.env`
Based on `.env.example` (leave unset or set to `http://localhost:5000/api` for local development):

```env
VITE_API_URL=http://localhost:5000/api
```

### 2. Backend `server/.env`
Based on `server/.env.example`:

```env
PORT=5000
NODE_ENV=development

# MongoDB Connection URI (required)
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/ai-interview-platform?retryWrites=true&w=majority

# Secret key for signing candidate and admin JWT tokens (required)
JWT_SECRET=your_super_secret_jwt_signing_key_change_in_production

# Groq Cloud API Key for AI question generation, evaluation & resume analysis
GROQ_API_KEY=gsk_your_groq_api_key_here

# Allowed frontend origin(s), comma-separated for multiple domains
CLIENT_URL=http://localhost:5173
```

Optional backend overrides supported by the codebase:
- `GROQ_MODEL`: Overrides the default Groq model (`openai/gpt-oss-120b`).
- `DEMO_USER_EMAIL`: Overrides the default demo account email (`demo@prepai.dev`).

> **Important:** Never commit `.env` files to Git. Both root `.gitignore` and `server/.gitignore` ignore `.env`.

---

## Running the Project Locally

Open two terminal windows:

**Terminal 1 — Start Backend API (`http://localhost:5000`):**
```bash
cd server
npm run dev
```

**Terminal 2 — Start Frontend App (`http://localhost:5173`):**
```bash
npm run dev
```

Frontend lint & production build verification:
```bash
npm run lint
npm run build
```

---

## Deployment Information

### Frontend (Vercel)
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://<your-backend-domain>/api`
- **SPA Routing:** Configured in `vercel.json` (rewrites `/(.*)` to `/index.html`) and `public/_redirects` (`/* /index.html 200`).

### Backend (Render / Node Hosting)
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start` (executes `node server.js`)
- **Required Environment Variables:** `PORT`, `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY`, `CLIENT_URL=https://ai-interview-platform-smoky-pi.vercel.app`
- **CORS:** `server/config/cors.js` allows `CLIENT_URL` and `https://ai-interview-platform-smoky-pi.vercel.app` with `credentials: true`, `OPTIONS` preflight support, and `Content-Type, Authorization` headers.
- **File Uploads Notice:** Profile avatars (`server/uploads/profile`) and resumes (`server/uploads/resumes`) currently write to the local filesystem; ephemeral hosting platforms (like Render free tier) reset local uploads across redeploys/restarts unless persistent disk or external object storage is configured.

---

## Security Considerations

- **JWT & Role Isolation:** Private routes enforce `protect` middleware; admin routes additionally enforce `adminOnly` (`isAdmin === true && !isDemo`). Ownership checks prevent candidates from reading, modifying, or evaluating another user's sessions.
- **Password & Secret Hygiene:** Passwords are hashed with `bcryptjs` and excluded via `.select("-password")` or explicit user DTO projection; secrets (`MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY`) remain strictly server-side.
- **Request Hardening:** Configured with `helmet` security headers, strict origin-checked `cors`, `1mb` JSON body limits, `express-validator` input validation/sanitization, and Express 5-safe NoSQL/prototype pollution filtering (`server/middleware/sanitize.js`).
- **Rate Limiting:** Tiered rate limits protect general API routes (`200 / 15m`), authentication attempts (`20 / 15m`), and Groq AI calls (`30 / 15m`).
- **Centralized Error Handling:** Production errors hide internal stack details and return standardized JSON error envelopes via `server/middleware/errorMiddleware.js`.
- **Camera Privacy:** Face detection executes locally in the browser; raw video/audio streams are never uploaded or passed to Groq or MongoDB.

---

## Future Improvements

- Migrate local Multer uploads (`server/uploads/profile` and `server/uploads/resumes`) to persistent cloud object storage (e.g., AWS S3 or Cloudinary) for production file durability.
- Introduce route-level `React.lazy()` code splitting and Vite `manualChunks` for `jspdf` / `html2canvas` / `recharts` to shrink the main bundle (`~1.28 MB` raw / `~384 kB` gzip).
- Add automated unit and integration test scripts under `server/package.json` and CI workflows (GitHub Actions).
- Add voice/speech-to-text answer input and coding-sandbox execution for algorithm rounds.

---

## Author

**Kiran (`lekkalakiran-22`)**

- **GitHub:** [https://github.com/lekkalakiran-22](https://github.com/lekkalakiran-22)
- **LinkedIn:** `[Add your LinkedIn profile URL]`

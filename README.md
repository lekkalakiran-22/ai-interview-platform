# AI Interview Preparation Platform

A production-grade, AI-powered mock interview SaaS platform that helps candidates prepare for real-world software engineering interviews with dynamic Groq AI question generation, comprehensive multi-metric evaluations, privacy-first camera session monitoring, ATS resume analysis, and verified performance certifications.

---

## Key Features

- **AI Question Generation & Tailored Interviews**: 9 specialized technical tracks (React, Node.js, MERN, Full Stack, Python, Java, SQL, DSA, DevOps/Cloud) calibrated across 3 difficulty tiers (Easy, Medium, Hard).
- **Comprehensive Diagnostic Evaluation**: Groq AI analyzes candidate answers for technical depth, design trade-offs, and communication clarity, returning composite scores, actionable strengths, and improvement roadmaps.
- **Privacy-First Camera Session Monitoring**:
  - 100% browser-local face presence detection (Native `FaceDetector` API -> Lazy ES Module Pico.js -> Optical skin-chrominance fallback).
  - **Zero video/audio frames are recorded or uploaded to any server or AI model.**
  - Strictly observational telemetry (presence ratio, face missing events) that does **not** penalize candidate scores.
- **Candidate Analytics & Progress Tracking**: Real-time performance trend charts, skill competency breakdowns, activity streak tracking, and unlockable achievements.
- **Official PDF Reports & Verified Certificates**: One-click generation of professional performance diagnostic reports (`jsPDF`) and verified certificates of completion.
- **ATS Resume Analyzer**: PDF/Word resume parser extracting technical skills, missing keywords, ATS compatibility scores, and personalized interview preparation recommendations.
- **Administrative Control Portal**: Secure role-based management suite for inspecting candidate transcripts, reviewing telemetry audit logs, managing users, and monitoring platform growth.

---

## Technology Stack

### Frontend
- **Framework**: React 19 + Vite 8
- **Routing**: React Router DOM (v7)
- **Styling**: CSS Design Tokens, Glassmorphism, Responsive Media Breakpoints
- **Data Visualization**: Recharts
- **Icons & Notifications**: React Icons, React Hot Toast
- **Export Tools**: jsPDF, jsPDF-autotable, html2canvas

### Backend
- **Runtime**: Node.js & Express 5
- **Database**: MongoDB & Mongoose 9
- **Authentication**: JSON Web Tokens (JWT) & bcryptjs
- **AI Engine**: Groq Cloud SDK (`llama-3.3-70b-versatile`)
- **Document Processing**: pdf-parse, mammoth, multer

---

## Architecture Overview

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT TIER (React SPA)                           |
|  - Candidate Cockpit (InterviewSession)                                           |
|  - Executive Assessment (Result, PDF Export, Certificate)                         |
|  - Real-Time Candidate Dashboard & History                                        |
|  - Client-Side Face Detector (Offscreen Canvas / Zero Remote Streaming)           |
+------------------------------------------+----------------------------------------+
                                           | HTTPS / REST APIs
                                           v
+-----------------------------------------------------------------------------------+
|                                 API TIER (Node.js & Express)                      |
|  - Auth & Admin Middleware (JWT Verification & Role Access Control)               |
|  - Centralized Error Handling & Upload Sanitization                               |
|  - Rate-Limited Groq AI Integration (Question Gen & Evaluation Services)          |
+---------------------+---------------------------------------+---------------------+
                      |                                       |
                      v                                       v
+-------------------------------------+     +---------------------------------------+
|          DATABASE TIER              |     |               AI TIER                 |
|       MongoDB Atlas / Local         |     |          Groq Cloud LLMs              |
|  - Users, Interviews, Resumes       |     |  - llama-3.3-70b-versatile            |
+-------------------------------------+     +---------------------------------------+
```

---

## Environment Configuration

### 1. Frontend Configuration (`.env`)
Create a `.env` file in the project root based on `.env.example`:

```bash
# In local development, leave unset to default to http://localhost:5000/api
VITE_API_URL=http://localhost:5000/api

# In production, set to your deployed backend API URL:
# VITE_API_URL=https://your-backend-domain.com/api
```

### 2. Backend Configuration (`server/.env`)
Create a `server/.env` file based on `server/.env.example`:

```bash
PORT=5000
NODE_ENV=development

# MongoDB Connection String
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/ai-interview-platform?retryWrites=true&w=majority

# Secret for signing JWT authentication tokens
JWT_SECRET=your_jwt_secret_key_here

# Groq Cloud API Key
GROQ_API_KEY=gsk_your_groq_api_key_here

# Allowed Frontend Origins for CORS (comma-separated for multiple origins)
CLIENT_URL=http://localhost:5173
```

> **Security Note**: Never commit actual `.env` files with private keys to source control. Both root and server `.gitignore` files are preconfigured to ignore `.env` files.

---

## Local Installation & Setup

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm (v9.0.0 or higher)
- MongoDB instance (Atlas or local `mongodb://localhost:27017/ai-interview-platform`)
- Groq Cloud API Key (obtain from [console.groq.com](https://console.groq.com))

### Step 1: Clone and Install Dependencies

```bash
# Install frontend root dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` in root, and copy `server/.env.example` to `server/.env` with your real database credentials and Groq API key.

### Step 3: Run the Application

```bash
# Terminal 1: Start Backend Server (runs on http://localhost:5000)
cd server
npm run dev

# Terminal 2: Start Frontend Dev Server (runs on http://localhost:5173)
npm run dev
```

Visit `http://localhost:5173` to register a candidate account or configure an interview.

---

## Production Deployment

### Frontend (Vercel, Netlify, Cloudflare Pages, Render)
1. **Build Command**: `npm run build`
2. **Publish Directory**: `dist`
3. **Environment Variable**: `VITE_API_URL=https://<your-backend-domain>/api`
4. **SPA Fallback Routing**:
   - For Netlify / Cloudflare: Pre-configured via `public/_redirects` (`/* /index.html 200`).
   - For Vercel: Pre-configured via root `vercel.json` rewrites.

### Backend (Render, Railway, Fly.io, AWS EC2 / ECS)
1. **Root Directory**: `server`
2. **Build Command**: `npm install`
3. **Start Command**: `npm start` (executes `node server.js`)
4. **Environment Variables**:
   - `PORT=5000` (or platform default `$PORT`)
   - `NODE_ENV=production`
   - `MONGO_URI=<your-production-mongodb-connection-string>`
   - `JWT_SECRET=<strong-random-secret-key>`
   - `GROQ_API_KEY=<your-groq-api-key>`
   - `CLIENT_URL=https://<your-frontend-domain>` (enforces production CORS)

---

## Camera Monitoring Privacy Model

- **100% Client-Side Detection**: Detection runs using browser APIs and an offscreen canvas.
- **Zero Video Transmission**: No video, audio, or canvas snapshots are ever sent to Groq or the server.
- **Non-Punitive Telemetry**: Observations (presence ratio, face missing count) are purely descriptive and do **not** affect candidate scores.
- **Candidate Autonomy**: Candidates can choose `[Continue Without Camera]` or pause/resume the feed at any moment.
- **Automatic Lifecycle Cleanup**: Media tracks immediately shut off when leaving or completing an interview.

---

## Screenshots

<!-- Add application screenshots here -->
*Candidate Dashboard & Cockpit*
*Real-Time Interview Session & Camera Panel*
*Executive AI Diagnostic Assessment & Score Breakdown*
*Admin Portal & Session Telemetry Audit Logs*

---

## Performance Notes

- Production build output generates a clean, modular asset manifest.
- The face detection engine uses code-splitting (`picoDetector.js` is an independent 1.82 kB lazy chunk loaded only when camera monitoring starts).
- Future optimization: Fine-grained code splitting of secondary vendor libraries (e.g. `html2canvas`, `jspdf`) into independent async chunks.

---

## License

This project is released under the MIT License.

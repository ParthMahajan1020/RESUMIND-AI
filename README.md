# RESUMIND AI — Enterprise Career Intelligence & Preparation SaaS Platform

[![CI/CD Pipeline](https://github.com/ParthMahajan1020/RESUMIND-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/ParthMahajan1020/RESUMIND-AI/actions/workflows/ci.yml)
[![Node.js Version](https://img.shields.io/badge/Node.js-%3E%3D22.0.0-brightgreen.svg)](https://nodejs.org/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)
[![React 19](https://img.shields.io/badge/Frontend-React%2019-61dafb.svg)](https://react.dev/)
[![Tailwind CSS v4](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38bdf8.svg)](https://tailwindcss.com/)
[![Express.js](https://img.shields.io/badge/Backend-Express%204.21-lightgrey.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-47a248.svg)](https://www.mongodb.com/)
[![Gemini AI](https://img.shields.io/badge/AI%20Engine-Google%20Gemini%20Flash-orange.svg)](https://ai.google.dev/)

---

## Table of Contents

1. [Project Title & Introduction](#1-project-title--introduction)
2. [Project Overview](#2-project-overview)
3. [Core Problem RESUMIND AI Solves](#3-core-problem-resumind-ai-solves)
4. [Main Differentiators](#4-main-differentiators)
5. [Feature Overview](#5-feature-overview)
6. [Complete Module Descriptions](#6-complete-module-descriptions)
7. [Technology Stack](#7-technology-stack)
8. [Architecture Overview](#8-architecture-overview)
9. [Frontend Structure](#9-frontend-structure)
10. [Backend Structure](#10-backend-structure)
11. [Database Models and Their Purposes](#11-database-models-and-their-purposes)
12. [Authentication and Authorization](#12-authentication-and-authorization)
13. [API Documentation](#13-api-documentation)
14. [Gemini AI Integration](#14-gemini-ai-integration)
15. [Installation Prerequisites](#15-installation-prerequisites)
16. [Clone Instructions](#16-clone-instructions)
17. [Environment Variable Setup](#17-environment-variable-setup)
18. [Backend Setup](#18-backend-setup)
19. [Frontend Setup](#19-frontend-setup)
20. [Development Commands](#20-development-commands)
21. [Testing Instructions](#21-testing-instructions)
22. [Production Build Instructions](#22-production-build-instructions)
23. [GitHub Actions CI/CD](#23-github-actions-cicd)
24. [Deployment Instructions](#24-deployment-instructions)
25. [Security Considerations](#25-security-considerations)
26. [Project Directory Structure](#26-project-directory-structure)
27. [Known Limitations](#27-known-limitations)
28. [Future Improvements](#28-future-improvements)
29. [Contribution Guidelines](#29-contribution-guidelines)
30. [License Information](#30-license-information)

---

## 1. Project Title & Introduction

**RESUMIND AI** is a production-grade, full-stack AI career intelligence platform. Built with a modern MERN architecture (MongoDB Atlas, Express.js, React 19, Node.js 22) and paired with the Google Gemini AI interactions engine, RESUMIND AI transforms traditional resume screening into a continuous, interactive career preparation ecosystem.

---

## 2. Project Overview

RESUMIND AI bridges the gap between what candidates claim on their resumes and their actual technical readiness for competitive tech hiring. Rather than delivering static document scores, the platform provides automated ATS parsing, multi-format resume ingestion, AI recruiter screening simulations, real-time voice and technical mock interviews, technical skill verification labs, personalized milestone roadmaps, and full job application pipeline management.

---

## 3. Core Problem RESUMIND AI Solves

- **The ATS Black Box:** Candidates submit resumes into Applicant Tracking Systems without understanding parsing failures, missing semantic keywords, or structural formatting incompatibilities.
- **Claim vs. Competency Gap:** Resumes list keywords, but recruiters look for verified skills and problem-solving depth. Candidates lack diagnostic benchmarks before walking into real interviews.
- **Unprepared Interview Cycles:** Mock interviews are often expensive, unstandardized, or lack structured technical and behavioral feedback.
- **Disjointed Job Hunting:** Candidates track jobs across separate spreadsheets, write cover letters in disconnected word processors, and lack targeted intelligence about the hiring companies.

---

## 4. Main Differentiators

| Feature | Conventional Resume Tools | RESUMIND AI |
|---|---|---|
| **Data Presentation** | Dense walls of text and generic templates | Ultra-compact visual telemetry, radar maps, and interactive metric rings |
| **Recruiter Insights** | Basic keyword match percentages | 6-second triage simulations with modeled attention heatmaps |
| **Skill Validation** | Self-reported checklist | Time-bounded, AI-generated technical assessment quizzes with proof badges |
| **Interview Prep** | Static question banks | Dynamic Bar-Raiser mock interviews with speech recognition & STAR evaluation |
| **Roadmap Generation** | Generic generic courses | Personalized, milestone-based curriculum generated from actual resume gaps |
| **Application Pipeline** | External spreadsheet tracking | Built-in drag-and-drop Kanban board with follow-up alerts and funnel conversion analytics |

---

## 5. Feature Overview

- **Multi-Format Ingestion:** Extracts structured plain text from PDF (`pdf-parse`), DOCX (`mammoth`), and legacy DOC (`word-extractor`).
- **Visual Intelligence Architecture:** High-contrast Light/Dark/System theme system with zero flash on reload, metric rings, radar competency charts, and Three.js hero visualization.
- **Collapsible Sidebar Navigation:** Minimalist desktop sidebar with compact icon-only collapsed state, animated floating tooltips, and responsive mobile overlay drawer.
- **Automated Recruiter Simulation:** Evaluates resume standouts, red flags, readability scores, and shortlist verdicts under simulated recruiter constraints.
- **Job Discovery & Tailoring:** Curated tech opportunities with automated AI resume tailoring exported directly into Resume Studio.
- **Full Privacy & Security Isolation:** Strict user scoping on all queries, HTTP-only JWT cookies, and rate-limiting protections.

---

## 6. Complete Module Descriptions

### CORE
- **Dashboard (`/dashboard`):** Unified career telemetry hub displaying career readiness velocity, skill radar, recruiter screen status, recent resume activity, and dynamic next-best action.
- **Notifications (`/notifications`):** Centralized alert center with category filtering, unread status indicators, read-all actions, and interview reminder triggers.

### INTELLIGENCE
- **Resume ATS (`/resume-analysis`):** Multi-file upload dropzone, animated ATS score ring, category breakdown gauges (Formatting, Impact, Keywords), and prioritized recommendations.
- **Job Matcher (`/job-matcher`):** Compares candidate resumes against target job descriptions, highlighting matching skills, missing keywords, and experience compatibility.
- **Skill Lab (`/skill-lab`):** Timed technical verification assessments generating proof-verified badges that link directly to candidate profiles.
- **Interview Room (`/interview`):** AI technical and behavioral mock interview room with live speech-to-text dictation, interactive voice wave visualizer, and STAR framework feedback.
- **Career Roadmap (`/career-roadmap`):** Dynamic step-by-step curriculum with connected milestones, estimated durations, and progress tracking.
- **Career Progress (`/career-progress`):** Career analytics dashboard tracking verified skills growth, interview practice history, and readiness trends.

### RECRUITER & PIPELINE
- **Recruiter Sim (`/recruiter-simulator`):** 6-second resume attention simulation modeling recruiter triage patterns and shortlisting criteria.
- **Job Discovery (`/jobs`):** Curated tech opportunities with compatibility ratings, bookmarking, and instant tailoring triggers.
- **Application AI (`/application-assistant`):** Document workspace generating tailored cover letters, recruiter outreach notes, and screening question answers.
- **Applications (`/applications`):** Interactive Kanban pipeline tracking stages (Saved, Applied, Screening, Interview, Offer, Rejected) with conversion funnel analytics.
- **Company Intel (`/company-intelligence`):** Enterprise dossiers detailing tech stacks, competitors, and technical and reverse-interview questions.

### STUDIO & PROFILE
- **Resume Studio (`/resume-studio`):** Structured section-by-section resume editor with live markdown preview, AI optimization triggers, and ATS PDF export.
- **User Profile (`/profile`):** Comprehensive professional identity page featuring an editable profile hero, avatar upload, completion gauge, real career telemetry, tri-state skills map, and portfolio showcase.
- **Settings (`/settings`):** Workspace customization managing identity parameters, job search scope, email/in-app notification toggles, and active theme previews.

---

## 7. Technology Stack

### Frontend
- **Framework:** React 19 (`react`, `react-dom`)
- **Build Tool:** Vite 8 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing:** React Router DOM v7
- **Animations:** Framer Motion v14
- **Visuals & Charts:** Recharts v3, Three.js v0.187
- **Icons:** Lucide React
- **HTTP Client:** Axios v1.21

### Backend
- **Runtime:** Node.js >= 22.0.0 (ECMAScript Modules)
- **Framework:** Express.js v4.21
- **Database:** MongoDB Atlas via Mongoose v8.12
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`
- **AI Integration:** Google Gen AI SDK (`@google/genai` v3.6)
- **File Parsing:** `multer`, `pdf-parse`, `mammoth`, `word-extractor`
- **Security:** `cookie-parser`, `cors`, custom sliding-window rate limiters

---

## 8. Architecture Overview

```mermaid
flowchart TD
    Client["React 19 Client (Vite + Tailwind v4)"]
    API["Express.js REST API (Node.js 22)"]
    DB[("MongoDB Atlas Database")]
    Gemini["Google Gemini AI API"]
    Storage["Local Disk / Object Storage"]

    Client -- "HTTP-Only JWT Cookie & REST Calls" --> API
    API -- "Mongoose Models & User Isolation" --> DB
    API -- "Candidate Prompts & Analysis" --> Gemini
    API -- "Resume Document Buffers" --> Storage
    Gemini -- "Structured JSON Diagnostics" --> API
    API -- "Telemetry & State" --> Client
```

---

## 9. Frontend Structure

```
client/
├── public/              # Static public assets
├── src/
│   ├── assets/          # Static media and brand graphics
│   ├── components/
│   │   ├── common/      # ProtectedRoute, ErrorBoundary
│   │   ├── dashboard/   # Sidebar, DashboardHeader
│   │   ├── ui/          # Button, Input, Modal, Dropdown
│   │   └── visual/      # MetricRing, SkillRadarGraph, Hero3DVisual, etc.
│   ├── context/         # AuthContext, ThemeContext
│   ├── hooks/           # useAuth, useTheme
│   ├── layouts/         # DashboardLayout, AuthLayout
│   ├── pages/           # 18 Application routes
│   ├── services/        # Axios API service clients
│   ├── index.css        # Tailwind directives and glassmorphic classes
│   ├── App.jsx          # Router and provider tree
│   └── main.jsx         # React DOM mounting
├── package.json
└── vite.config.js
```

---

## 10. Backend Structure

```
server/
├── config/              # Database connection and environment config
├── controllers/         # Request handling and business logic
├── middleware/          # JWT auth, validation, rate limiting, error handling
├── models/              # 15 Mongoose schemas
├── routes/              # Express API route definitions
├── services/            # Gemini AI service, document extraction, storage
├── tests/               # Automated test suites (Phases 1-5)
├── utils/               # JWT helper functions
├── server.js            # Express application bootstrap
└── package.json
```

---

## 11. Database Models and Their Purposes

1. **User (`User.js`):** Credentials, professional headline, bio, location, target role, education, experience, projects, certifications, claimed skills, preferences, and theme settings.
2. **Resume (`Resume.js`):** Uploaded document metadata, raw extracted text, file paths, and parsing timestamps.
3. **ResumeAnalysis (`ResumeAnalysis.js`):** Computed ATS scores, category metrics, strengths, weaknesses, and missing keywords.
4. **ResumeVersion (`ResumeVersion.js`):** Role-tailored resume snapshots saved within Resume Studio.
5. **JobMatch (`JobMatch.js`):** Compatibility scores and skill gap analyses between candidate resumes and specific job descriptions.
6. **SkillAssessment (`SkillAssessment.js`):** Technical quiz questions, candidate responses, scored results, and proof verification badges.
7. **Interview (`Interview.js`):** Bar-Raiser mock interview sessions, question transcripts, evaluations, and overall scorecards.
8. **CareerRoadmap (`CareerRoadmap.js`):** Multi-milestone curriculum pathways, skill requirements, duration estimates, and progress percentages.
9. **Job (`Job.js`):** Seeded and manually logged career openings with requirements and compensation ranges.
10. **SavedJob (`SavedJob.js`):** User-bookmarked job opportunities.
11. **RecruiterReview (`RecruiterReview.js`):** 6-second triage simulation results, red flag audits, and shortlisting verdicts.
12. **ApplicationDocument (`ApplicationDocument.js`):** Generated cover letters, outreach notes, and screening responses.
13. **JobApplication (`JobApplication.js`):** Kanban pipeline tracking company, title, stage, reminders, and interview dates.
14. **CompanyResearch (`CompanyResearch.js`):** Intelligence dossiers covering company architecture, tech stacks, and interview preparation.
15. **Notification (`Notification.js`):** In-app alert queue with priority flags, read states, and target route deep-links.

---

## 12. Authentication and Authorization

- **Email OTP Verification (Brevo):** Account registration requires 6-digit email OTP verification before session activation. OTPs are hashed with `bcryptjs`, expire in 10 minutes, enforce rate-limiting (30s cooldown), and lock after 5 failed attempts.
- **Forgot / Reset Password Flow:** Secure password reset via 6-digit email OTP with enumeration protection (generic response regardless of email existence). Password resets immediately terminate existing sessions.
- **Stateless JWT Tokens:** Authentication utilizes signed JSON Web Tokens (`resumind_token`) stored in `httpOnly`, `sameSite: strict` cookies to prevent XSS credential theft.
- **Password Protection:** Passwords are encrypted with `bcryptjs` using 12 salt rounds before persisting to MongoDB.
- **Route Authorization (`protect` middleware):** Every protected endpoint validates the active session cookie, loads the authenticated user, and attaches `req.user`.
- **Tenant Isolation:** All database queries enforce scoping to the authenticated user ID (`{ user: req.user._id }`), ensuring cross-account data isolation.

---

## 13. API Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Create account and dispatch 6-digit email verification OTP.
- `POST /api/auth/verify-email-otp` — Verify registration OTP and activate session with HTTP-only cookie.
- `POST /api/auth/resend-email-otp` — Resend registration verification OTP (30s cooldown).
- `POST /api/auth/login` — Authenticate credentials and set HTTP-only cookie (blocks unverified emails).
- `POST /api/auth/forgot-password` — Request 6-digit password reset OTP (anti-enumeration response).
- `POST /api/auth/verify-reset-otp` — Validate password reset OTP.
- `POST /api/auth/reset-password` — Update password using verified OTP and terminate active sessions.
- `POST /api/auth/resend-reset-otp` — Resend password reset OTP (30s cooldown).
- `POST /api/auth/logout` — Invalidate session and clear cookie.
- `GET /api/auth/me` — Retrieve active user session profile.
- `PUT /api/auth/profile` — Update professional identity, goals, and preferences.

### Resume & ATS Intelligence (`/api/resumes`, `/api/analysis`)
- `POST /api/resumes/upload` — Upload PDF/DOCX resume and extract text.
- `GET /api/resumes/history` — List user's uploaded resumes.
- `GET /api/resumes/stats` — Summary counts of uploaded resumes.
- `DELETE /api/resumes/:id` — Delete uploaded resume and associated data.
- `POST /api/analysis/:resumeId` — Trigger Gemini ATS diagnostic analysis.
- `GET /api/analysis/:resumeId` — Retrieve ATS score breakdown.

### Job Matching & Discovery (`/api/job-matches`, `/api/jobs`, `/api/saved-jobs`)
- `POST /api/job-matches` — Analyze match between resume and job description.
- `GET /api/jobs` — Retrieve curated opportunities list.
- `POST /api/jobs/manual` — Add custom job opening.
- `POST /api/saved-jobs/:jobId` — Bookmark job opportunity.
- `GET /api/saved-jobs` — List bookmarked opportunities.

### Career Preparation & Assessments (`/api/skill-assessments`, `/api/interviews`, `/api/career-roadmaps`, `/api/career-progress`)
- `POST /api/skill-assessments/generate` — Generate timed technical quiz.
- `POST /api/skill-assessments/:id/submit` — Submit answers and calculate score.
- `POST /api/interviews/start` — Initiate interactive mock interview.
- `POST /api/interviews/:id/answer` — Submit response to current question.
- `POST /api/interviews/:id/complete` — Conclude interview and generate debrief.
- `POST /api/career-roadmaps/generate` — Create personalized milestone roadmap.
- `GET /api/career-progress/overview` — Retrieve unified readiness analytics.

### Recruiter Simulation & Pipeline (`/api/recruiter-reviews`, `/api/application-assistant`, `/api/applications`, `/api/company-intelligence`, `/api/notifications`)
- `POST /api/recruiter-reviews` — Run 6-second triage simulation.
- `POST /api/application-assistant/generate` — Generate cover letter or outreach note.
- `POST /api/applications` — Track new application in Kanban pipeline.
- `PATCH /api/applications/:id/status` — Move Kanban pipeline stage.
- `POST /api/company-intelligence/research` — Generate company dossier.
- `GET /api/notifications` — Fetch user alerts and unread counts.
- `PATCH /api/notifications/read-all` — Mark all user notifications as read.

---

## 14. Gemini AI Integration

RESUMIND AI integrates Google's Gemini models using the official `@google/genai` SDK:
- **Default Model:** `gemini-3.1-flash-lite` for low-latency scoring and document processing.
- **Automated Fallback Cascade:** If primary model rate limits or transient errors occur, the backend automatically cascades through secondary fallback models (`gemini-2.5-flash`, `gemini-3.5-flash-lite`, `gemini-3.8-flash`) before reporting failure.
- **Strict Structured Output:** Analysis routines enforce structured JSON extraction via system prompts and validation schemas.

---

## 15. Installation Prerequisites

Ensure the following tools are installed on your host machine:
- **Node.js:** `>= 22.0.0` (required by `@google/genai` and modern ESM features)
- **npm:** `>= 10.0.0`
- **MongoDB Atlas or Local MongoDB:** `>= 6.0.0`
- **Google Gemini API Key:** Accessible via [Google AI Studio](https://aistudio.google.com/)

---

## 16. Clone Instructions

```bash
git clone https://github.com/ParthMahajan1020/RESUMIND-AI.git
cd RESUMIND-AI
```

---

## 17. Environment Variable Setup

### Backend (`server/.env`)
Create `server/.env` based on `server/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/resumind?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_at_least_32_characters_long
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.1-flash-lite

# Brevo Transactional Email Service
BREVO_API_KEY=your_brevo_api_key_here
BREVO_SENDER_EMAIL=support@resumind.ai
BREVO_SENDER_NAME=RESUMIND AI
```

### Frontend (`client/.env`)
Create `client/.env` based on `client/.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 18. Backend Setup

```bash
cd server
npm ci
```

---

## 19. Frontend Setup

```bash
cd ../client
npm ci
```

---

## 20. Development Commands

Run both servers concurrently in separate terminal sessions from the project root:

**Terminal 1 — Backend:**
```bash
npm --prefix server run dev
# Server runs at http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
npm --prefix client run dev
# Frontend runs at http://localhost:5173
```

---

## 21. Testing Instructions

RESUMIND AI maintains an integrated test suite verifying authentication, resume processing, career roadmaps, recruiter simulators, and production readiness:

```bash
# Run complete automated backend test suite (94 passing tests)
npm --prefix server test

# Run individual phase test suites
npm --prefix server run test:auth
npm --prefix server run test:phase2
npm --prefix server run test:phase3
npm --prefix server run test:phase4
npm --prefix server run test:phase5
```

---

## 22. Production Build Instructions

Validate code formatting, linting rules, and compile production assets:

```bash
# Run ESLint validation
npm --prefix client run lint

# Compile production client build
npm --prefix client run build
```

The compiled static assets are generated in `client/dist`.

---

## 23. GitHub Actions CI/CD

The repository includes an automated CI/CD pipeline configured in `.github/workflows/ci.yml`:
- **Environment:** Ubuntu Latest on Node.js `22.x`.
- **Backend Job (`backend-checks`):** Executes `npm ci` and runs all 94 automated backend tests with in-memory MongoDB.
- **Frontend Job (`frontend-checks`):** Executes `npm ci`, verifies zero ESLint warnings, and confirms Vite compilation.

---

## 24. Deployment Instructions

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete step-by-step cloud deployment guide.

### Render Backend + Vercel Frontend + MongoDB Atlas
1. **MongoDB Atlas:** Target database `RESUMIND_AI` with restricted Network Access and automated backups.
2. **Backend Service (Render — `render.yaml`):**
   - Root directory: `server`
   - Build command: `npm ci --omit=dev`
   - Start command: `npm start`
   - Health check path: `/health`
   - Storage: `STORAGE_PROVIDER=gridfs` (default in production) or private S3/R2 (`STORAGE_PROVIDER=s3`)
3. **Frontend (Vercel — `client/vercel.json`):**
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment Variable: `VITE_API_BASE_URL=https://your-backend.onrender.com/api`

---

## 25. Security Considerations

- **CSRF & Cookie Protection:** Cookies use `httpOnly: true`, `sameSite: strict`, and conditional `secure: true` in production.
- **Security Headers:** Express middleware sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `X-XSS-Protection`.
- **Sliding-Window Rate Limiting:** Enforces request quotas on authentication and AI endpoints to mitigate brute-force attacks.
- **Sanitized Uploads:** File uploads restrict mime types to PDF, DOCX, and DOC, rejecting executable attachments.

---

## 26. Project Directory Structure

```
RESUMIND-AI/
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI/CD definition
├── client/                      # React 19 frontend
│   ├── public/
│   ├── src/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── vite.config.js
├── server/                      # Express.js backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── .gitignore                   # Root repository gitignore
├── DEPLOYMENT.md                # Deployment architecture guide
└── README.md                    # Project documentation
```

---

## 27. Known Limitations

- **Browser Speech Recognition Support:** Live voice dictation in the Interview Room relies on the browser's Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`), which requires Chromium-based browsers or Safari.
- **AI Rate Spikes:** Heavy concurrent Gemini API requests may experience transient spikes; the built-in fallback cascade mitigates this.

---

## 28. Future Improvements

- **WebRTC Video Proctoring:** Optional camera recording with posture and eye-contact feedback during mock interviews.
- **Direct S3 / Cloudflare R2 Uploads:** Direct signed S3 URL uploads for high-volume enterprise document processing.
- **Collaborative Recruiter Portal:** Multi-tenant workspace allowing hiring managers to review verified candidate talent pools.

---

## 29. Contribution Guidelines

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/career-intelligence-upgrade`).
3. Ensure all tests pass (`npm --prefix server test` and `npm --prefix client run lint`).
4. Commit changes following conventional commits (`git commit -m 'feat: add interactive career analytics'`).
5. Push to the branch (`git push origin feature/career-intelligence-upgrade`).
6. Open a Pull Request.

---

## 30. License Information

This project is licensed under the **ISC License**. See the `LICENSE` file for details.

---

## 31. Admin Control Center Architecture & Governance

RESUMIND AI includes an integrated, enterprise-grade **Admin Control Center** accessible at `/admin/*` with completely isolated authentication, role-based access control (RBAC), independent theme state (`resumind_admin_theme`), real-time MongoDB analytics, user activity telemetry, Gemini AI usage/cost intelligence, live system health pings, and an append-only audit log.

### Admin Roles & Permission Matrix

| Role | Capabilities |
|---|---|
| `SUPER_ADMIN` | Full platform access: manage administrators, manage users, view/export audit logs, configure AI pricing & platform settings |
| `ADMIN` | Manage users (suspend, reactivate, deletion request, support notes, audited sensitive access), view activity, AI analytics, platform analytics, audit logs |
| `SUPPORT_ADMIN` | View authorized user profiles, add support notes, view user activity & system health; cannot suspend users, manage admins, or edit settings |
| `ANALYST` | Read-only access to anonymized analytics and AI usage trends; cannot access user PII or modify accounts |

### Provisioning the Initial Super Admin

Administrator accounts can **never** be created through public registration. Provision the initial `SUPER_ADMIN` via the controlled CLI script:

```bash
# Option A: Interactive terminal prompt
npm --prefix server run seed:admin

# Option B: Via environment variables in server/.env (ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD, ADMIN_SEED_NAME)
npm --prefix server run seed:admin
```

### Multi-Factor Authentication (MFA)

- All administrator sign-ins enforce **Email OTP MFA** via Brevo (`BREVO_API_KEY`, or `BREVO_MOCK=true` in local development/test).
- Credentials are verified first (`POST /api/admin/auth/login`), issuing a short-lived hashed challenge token and dispatching a 6-digit OTP (5-minute expiry, 5-attempt lockout, 30s resend cooldown).
- Completing `POST /api/admin/auth/mfa/verify` issues an HTTP-only `resumind_admin_token` cookie scoped with `audience: 'resumind-admin'`, `issuer: 'resumind-ai'`, and `tokenVersion`.

### Admin API Endpoints (`/api/admin`)

- **Auth:** `POST /auth/login`, `POST /auth/mfa/verify`, `POST /auth/mfa/resend`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/profile`, `PATCH /auth/password`
- **Dashboard:** `GET /dashboard/overview`, `GET /dashboard/trends`, `GET /dashboard/feature-usage`
- **User Management:** `GET /users`, `GET /users/export`, `GET /users/:id`, `GET /users/:id/activity`, `PATCH /users/:id/status`, `POST /users/:id/notes`, `POST /users/:id/deletion-request`, `POST /users/:id/sensitive-access`
- **Activity Monitoring:** `GET /activity`, `GET /activity/:id`
- **AI Intelligence:** `GET /ai-usage/overview`, `GET /ai-usage/trends`, `GET /ai-usage/by-feature`, `GET /ai-usage/by-user`
- **Platform Analytics:** `GET /analytics/users`, `GET /analytics/features`, `GET /analytics/engagement`
- **System Health:** `GET /system/health`, `GET /system/metrics`, `GET /system/events`
- **Audit Logs (Append-Only):** `GET /audit-logs`, `GET /audit-logs/export`
- **Settings & Team:** `GET /settings`, `PATCH /settings`, `GET /settings/admins`, `POST /settings/admins`, `PATCH /settings/admins/:id`

### Activity & AI Usage Tracking

- **User Activity (`UserActivity`):** Records 20+ lifecycle and feature events. `sanitizeActivityMetadata` recursively redacts `password`, `otp`, `token`, `apiKey`, `rawText`, `extractedText`, and `transcript` before persistence.
- **AI Usage (`AIUsageLog`):** Automatically instruments `aiProvider` via `AsyncLocalStorage` to record latency, status (`success`, `failed`, `rate_limited`), token counts from Gemini `usageMetadata` (explicitly marked unavailable if not returned), and configurable estimated costs from `PlatformSetting`.

### Testing Admin Security & Integration

```bash
# Run dedicated Admin security, RBAC, and integration suite (16 tests)
npm --prefix server run test:admin

# Run complete backend test suite (all phases + OTP + security audit + admin)
npm --prefix server test
```

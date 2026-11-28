# RESUMIND AI — Production Deployment & DevOps Architecture Guide

## 1. Overview
RESUMIND AI is an enterprise-grade AI career intelligence and recruiter simulation SaaS platform built with the MERN stack (MongoDB, Express, React, Node.js) paired with Google Gemini AI.

---

## 2. Environment Variables Configuration

### Backend (`server/.env`)
| Variable | Description | Example / Default |
|---|---|---|
| `PORT` | Node.js Express listener port | `5000` |
| `NODE_ENV` | Environment mode (`development`, `production`, `test`) | `production` |
| `MONGO_URI` | MongoDB Atlas replica set connection string | `mongodb+srv://<user>:<password>@cluster.mongodb.net/resumind?retryWrites=true&w=majority` |
| `JWT_SECRET` | 64+ char cryptographic secret for session signing | `0a8b9c...` (cryptographically strong secret) |
| `JWT_EXPIRES_IN` | Token duration | `7d` |
| `CLIENT_URL` | Frontend origin for CORS authorization | `https://resumind.ai` |
| `GEMINI_API_KEY` | Google Gemini AI API key | `AIzaSy...` |
| `STORAGE_PROVIDER` | Object storage provider for resume assets | `local` \| `cloudinary` \| `s3` |
| `CLOUDINARY_URL` | Optional: Cloudinary CDN connection string | `cloudinary://API_KEY:API_SECRET@CLOUD_NAME` |

### Frontend (`client/.env`)
| Variable | Description | Example / Default |
|---|---|---|
| `VITE_API_BASE_URL` | Base endpoint URL for backend API | `/api` (or `https://api.resumind.ai/api`) |

---

## 3. Local Development Setup

**Prerequisites:**
- Node.js >= 22.0.0 (required by `@google/genai` SDK and CI/CD environment)
- npm >= 10.0.0
- MongoDB Atlas cluster connection string

1. **Clone repository:**
   ```bash
   git clone https://github.com/your-org/resumind-ai.git
   cd resumind-ai
   ```

2. **Install dependencies:**
   ```bash
   # Install backend dependencies
   cd server && npm install
   
   # Install frontend dependencies
   cd ../client && npm install
   ```

3. **Start services:**
   - Backend: `cd server && npm run dev` (Runs at `http://localhost:5000`)
   - Frontend: `cd client && npm run dev` (Runs at `http://localhost:5173`)

4. **Run test suites:**
   ```bash
   # Backend: 94 tests across Phases 1-5
   cd server && npm test
   
   # Frontend lint & build check
   cd ../client && npm run lint && npm run build
   ```

---

## 4. Production Deployment Architectures

### Option A: Monorepo Deployment (Render / Railway / Fly.io)
1. **Database:** Deploy MongoDB Atlas M10+ cluster with automated backups and network IP access whitelist.
2. **Backend Web Service:**
   - Build command: `cd server && npm install --production`
   - Start command: `node server.js`
   - Health check path: `/api/health`
3. **Frontend Static Site (Vercel / Cloudflare Pages / Netlify):**
   - Framework preset: `Vite`
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Set environment variable: `VITE_API_BASE_URL=https://api.yourdomain.com/api`

---

## 5. Persistent Resume Object Storage Design

For production environments, temporary local disk storage (`uploads/`) should be augmented with cloud object storage:

```javascript
// Storage Abstraction Architecture (server/services/storageService.js)
import cloudinary from 'cloudinary';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

export const uploadAsset = async (fileBuffer, fileName, mimeType) => {
  if (process.env.STORAGE_PROVIDER === 's3') {
    const s3 = new S3Client({ region: process.env.AWS_REGION });
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: `resumes/${Date.now()}-${fileName}`,
      Body: fileBuffer,
      ContentType: mimeType,
    }));
    return `https://${process.env.AWS_BUCKET_NAME}.s3.amazonaws.com/resumes/${fileName}`;
  }
  // Default fallback to secure local disk in dev
};
```

---

## 6. Security & Performance Baseline Checklist

- [x] **Rate Limiting:** Sliding-window rate-limiter prevents DDoS and brute force attacks on auth and heavy AI endpoints.
- [x] **HTTP Security Headers:** Standard headers (`nosniff`, `DENY` framing, XSS protection, strict referrer policy) applied on all responses.
- [x] **Multi-User Data Isolation:** All MongoDB queries scoped by `user: req.user._id` with explicit 404 access gates.
- [x] **HTTP-Only Cookies:** `resumind_token` stored with `httpOnly: true`, `sameSite: 'strict'`, and `secure: true` in production.
- [x] **Zero Flashing Themes:** Dark & light mode initialized via synchronous `<head>` script before React hydration.

---

## 7. Troubleshooting Guide

| Issue | Root Cause | Fix |
|---|---|---|
| `503 Service Unavailable` on AI calls | Gemini API rate spikes | The built-in retry fallback model (`gemini-2.5-flash` / `gemini-3.1-flash-lite`) automatically catches transient errors and retries. |
| `401 Unauthorized` on protected routes | Cookie missing or expired | Ensure `credentials: true` in Axios and browser allows cross-origin cookies if API is on a separate domain. |
| Blank screen on route navigation | React runtime null access | All pages have been guarded with `isLoading` spinners, safe date formatters, and loose inequality (`!= null`) checks. |

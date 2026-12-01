# RESUMIND AI — Production Deployment Guide

## 1. Architecture Overview
RESUMIND AI uses a decoupled cloud deployment architecture:
- **Frontend:** React 19 + Vite + Tailwind CSS hosted on **Vercel** (`client/`)
- **Backend API:** Node.js 22 + Express hosted on **Render** (`server/`)
- **Database & GridFS Storage:** **MongoDB Atlas** (`RESUMIND_AI` database)
- **AI Engine:** **Google Gemini** (`@google/genai`) invoked strictly server-side
- **Transactional Email & MFA:** **Brevo** (`@getbrevo/brevo`) invoked strictly server-side
- **Optional Private Object Storage:** AWS S3 / Cloudflare R2 (via `STORAGE_PROVIDER=s3`) or MongoDB GridFS (`STORAGE_PROVIDER=gridfs`)

---

## 2. Render Backend Deployment
1. Create a new **Web Service** on Render connected to `ParthMahajan1020/RESUMIND-AI` (or import the root `render.yaml` Blueprint).
2. Configure exact service settings:
   - **Root Directory:** `server`
   - **Runtime:** `Node` (Node.js `>=22.0.0`, enforced in `server/package.json`)
   - **Build Command:** `npm ci --omit=dev`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/health`
3. Verify the server binds to `0.0.0.0:$PORT` and enables `app.set('trust proxy', 1)` for Render's TLS reverse proxy.

---

## 3. Vercel Frontend Deployment
1. Import `ParthMahajan1020/RESUMIND-AI` into Vercel.
2. Configure exact project settings:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. `client/vercel.json` is pre-configured with SPA rewrites (`/(.*) -> /index.html`) so direct navigation and browser refresh work on all routes (`/login`, `/dashboard`, `/admin`, `/admin/login`, etc.), plus security and asset cache headers.
4. Set Environment Variable in Vercel:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`

---

## 4. MongoDB Atlas Configuration
1. **Database Name:** Ensure your connection string explicitly targets `/RESUMIND_AI` (never `CommunityConnect`):
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/RESUMIND_AI?retryWrites=true&w=majority
   ```
2. **Network Access:**
   - Recommended: Add Render's static outbound IP addresses (available in Render service settings under *Connect -> Outbound*) to MongoDB Atlas **Network Access** allowlist.
   - If using Render Free/Starter dynamic outbound IPs without static egress, temporarily allow `0.0.0.0/0` **only** alongside strong SCRAM-SHA-256 database user credentials scoped strictly to `readWrite` on `RESUMIND_AI`.
3. **Backup & Recovery:** Enable MongoDB Atlas Continuous Cloud Backup or Daily Automated Snapshots with Point-in-Time Recovery (PITR) on M10+ clusters, and periodically export critical governance collections.

---

## 5. Environment Variable Configuration

### Render (`server/.env`)
| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | Yes | `production` |
| `HOST` | Yes | `0.0.0.0` |
| `MONGODB_URI` | Yes | Atlas URI pointing to `/RESUMIND_AI` |
| `JWT_SECRET` | Yes | 64-char random secret for user sessions (`resumind_token`) |
| `ADMIN_JWT_SECRET` | Yes | Separate 64-char random secret for admin sessions (`resumind_admin_token`) |
| `CLIENT_URL` | Yes | Exact Vercel origin, e.g. `https://resumind-ai.vercel.app` |
| `CORS_ORIGINS` | Optional | Comma-separated additional allowed origins (custom domain, etc.) |
| `GEMINI_API_KEY` | Yes | Google Gemini API key |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.1-flash-lite` |
| `BREVO_API_KEY` | Yes | Brevo transactional API key |
| `BREVO_SENDER_EMAIL` | Yes | Verified Brevo sender email |
| `BREVO_SENDER_NAME` | Optional | `RESUMIND AI` |
| `STORAGE_PROVIDER` | Yes | `gridfs` (default in production) or `s3` |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | If `s3` | Private S3 / Cloudflare R2 credentials |

### Vercel (`client`)
| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE_URL` | Yes | `https://<your-render-service>.onrender.com/api` |

---

## 6. Gemini Configuration
- `GEMINI_API_KEY` is used strictly server-side in `server/services/ai/aiProvider.js` with a 15-second request timeout and automatic model fallback cascade.
- Every Gemini invocation is recorded in `AIUsageLog` (latency, outcome, token counts when returned by Gemini, and configurable estimated USD cost).

---

## 7. Brevo Configuration
- Verify your sender domain/email in the Brevo dashboard (`BREVO_SENDER_EMAIL`).
- Do **not** set `BREVO_MOCK=true` in production.
- Used for user registration OTP, password reset OTP, password reset confirmation, and mandatory Administrator MFA OTP.

---

## 8. File Storage Configuration
- Render's local disk is ephemeral. `server/services/storageService.js` automatically persists uploads to:
  - **Private S3 / R2** when `STORAGE_PROVIDER=s3` and S3 credentials are configured.
  - **MongoDB GridFS (`resumes` bucket)** when `STORAGE_PROVIDER=gridfs` (automatic default when `NODE_ENV=production` without S3 credentials).
- Files are never exposed via public URLs; downloads stream only through authenticated `GET /api/resume/:id/download` with strict `{ _id, user: req.user._id }` ownership checks.

---

## 9. One-Time Production Admin Provisioning
Never enable public admin registration and never auto-seed on startup.
To provision the initial `SUPER_ADMIN` in production:
1. Open Render Shell (or run locally pointing `MONGODB_URI` to production `RESUMIND_AI` temporarily):
   ```bash
   npm run seed:admin
   ```
2. To explicitly rotate/update the `SUPER_ADMIN` password later (revokes prior admin sessions):
   ```bash
   npm run admin:update-credentials
   ```

---

## 10. CORS & Cross-Site Cookies
Because Vercel (`*.vercel.app`) and Render (`*.onrender.com`) are cross-site origins:
- `server.js` configures `credentials: true` with exact origin matching (never `*` wildcard).
- Both `resumind_token` (user) and `resumind_admin_token` (admin) automatically set:
  - `httpOnly: true`
  - `secure: true` (when `NODE_ENV=production`)
  - `sameSite: 'none'` (when `NODE_ENV=production`)
  - `path: '/'`

---

## 11. Production Verification Steps
1. Hit `GET https://<render-url>/health` and confirm HTTP `200` with `database.connected: true`.
2. Open `https://<vercel-url>/login` and verify User registration + Brevo OTP email + login + `/dashboard` refresh.
3. Open `https://<vercel-url>/admin/login` (or click the `Admin Login` tab), sign in with `SUPER_ADMIN`, verify Brevo MFA OTP, and confirm `/admin` loads real MongoDB telemetry.
4. Upload and download a PDF resume, then redeploy/restart Render and confirm the file remains downloadable.

---

## 12. Troubleshooting
- **401 on `/auth/me` or `/admin/auth/me` after login in production:** Verify `NODE_ENV=production` on Render, `CLIENT_URL` matches the exact `https://` Vercel URL (no trailing slash), and `VITE_API_BASE_URL` uses `https://`.
- **CORS Error:** Add the exact Vercel preview or custom domain to `CORS_ORIGINS` (comma-separated).
- **MFA / OTP Email Not Arriving:** Verify `BREVO_API_KEY` and that `BREVO_SENDER_EMAIL` is verified in Brevo.

---

## 13. Rollback Instructions
- **Render:** In the Render Dashboard, open *Events* / *Deploys* and click **Rollback to previous deploy** on the last healthy commit.
- **Vercel:** In the Vercel Dashboard, open *Deployments*, select the previous healthy deployment, and click **Promote to Production**.

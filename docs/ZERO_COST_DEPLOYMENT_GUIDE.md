# CampusConnect 2.0 — Zero-Cost Deployment & Environment Guide

**Budget target:** **₹0**  
This guide strictly separates **Environment A (Local Development)** from **Environment B (Production Deployment)** so CampusConnect works reliably without paid services and never depends on temporary AWS Builder Lab credentials.

---

## Environment A: Local Development (₹0)

- **Frontend:** React 18 + Vite 6 (`http://localhost:5173`, proxies `/api` → `http://localhost:5001`)
- **Backend:** Node.js + Express (`http://localhost:5001`)
- **Database:** Zero-config embedded `mongodb-memory-server` (automatic when `MONGODB_URI` is empty) or local Homebrew MongoDB (`mongodb://127.0.0.1:27017/campusconnect`)
- **Amazon S3:** **Optional.** Leave `AWS_S3_BUCKET` empty in `server/.env`. All core features (auth, events, search, registration, QR passes, check-ins, analytics, announcements) continue working normally, while upload/download endpoints honestly return `503 S3_NOT_CONFIGURED` (never fake AWS responses).

### Local Commands
```bash
npm run install:all
cp server/.env.example server/.env
npm run dev

# In a second terminal (real API verification):
npm run test:api --prefix server
npm run test:aws --prefix server

# Production frontend build check:
npm run build --prefix client
```

---

## Environment B: Zero-Cost Production Deployment (Preferred)

| Layer | Service | Cost Target | Known Free-Tier Limitations (Verify Before Deploying) |
| :--- | :--- | :--- | :--- |
| **Frontend** | **Vercel** (Hobby) | ₹0 | Personal/non-commercial use; existing [`client/vercel.json`](../client/vercel.json) already handles SPA routing |
| **Backend** | **Render** (Free Web Service) | ₹0 | Spins down after inactivity (cold-start delay on first request); monthly instance-hour limits; ephemeral disk |
| **Database** | **MongoDB Atlas** (M0 Free Cluster) | ₹0 | Shared cluster, 512 MB storage limit, may pause after extended inactivity |
| **File Storage** | **Amazon S3** (Private Bucket, optional until persistent account ready) | ₹0 within eligible AWS Free Tier / credits | Standard AWS account eligibility rules and regional storage/request limits apply — **always verify current AWS Free Tier terms and set a billing alarm**. Do **not** use temporary AWS Builder Lab credentials here. |

> **Why not migrate to Amplify or EC2?**  
> Your repository already has working Vercel (`client/vercel.json`) and Render (`render.yaml`) configurations. Migrating the backend to EC2 introduces potential compute/IPv4/EBS charges after free-tier expiry and unnecessary ops overhead. `amplify.yml` remains available in the repo as an optional alternative, not a requirement.

---

### Exact Deployment Steps

#### 1. Database — MongoDB Atlas (M0 Free)
1. Create a free M0 cluster and database user (read/write).
2. Allow network access (`0.0.0.0/0` for Render free tier dynamic egress IPs).
3. Copy the SRV connection string (`mongodb+srv://...`).

#### 2. Backend — Render Free Web Service
Use existing [`render.yaml`](../render.yaml) or create a Web Service from `https://github.com/amulyaverse/CampusConnect`:
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `MONGODB_URI=<your-atlas-srv-uri>`
  - `JWT_SECRET=<generate a 32+ char cryptographically random string>`
  - `JWT_EXPIRES_IN=7d`
  - `CLIENT_URL=https://<your-project>.vercel.app`
  - **Optional (only with a persistent authorized AWS account):**
    - `AWS_REGION=ap-south-1`
    - `AWS_S3_BUCKET=<your-private-bucket-name>`
    - `AWS_ACCESS_KEY_ID=<least-privilege-iam-user-key>`
    - `AWS_SECRET_ACCESS_KEY=<least-privilege-iam-user-secret>`
    - `AWS_PRESIGNED_UPLOAD_TTL=300`
    - `AWS_PRESIGNED_DOWNLOAD_TTL=300`

#### 3. Frontend — Vercel
Import `https://github.com/amulyaverse/CampusConnect`:
- **Framework Preset:** `Vite`
- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_API_URL=https://<your-render-service>.onrender.com`
  - *(Do NOT add any AWS keys or secrets here.)*

#### 4. Connecting Persistent Amazon S3 (Post-Lab)
1. Create a private bucket in your own persistent AWS account (Block Public Access: **all 4 ON**, default encryption: **SSE-S3 / AES-256**).
2. Apply [`aws/cors-config.json`](../aws/cors-config.json) with your exact Vercel origin (e.g. `https://campusconnect.vercel.app`).
3. Create IAM policy from [`aws/iam-policy.json`](../aws/iam-policy.json) (replace `YOUR_BUCKET_NAME`) and attach to a dedicated least-privilege IAM user.
4. Set a **₹0 / $0.01–$1 AWS Billing Budget Alert** in AWS Billing Console so you are notified immediately if usage ever approaches a billable threshold.
5. Add the `AWS_*` env vars to Render, redeploy, and verify live upload → `HeadObjectCommand` confirm → preview → download → delete.

---

## Live Upload & Download Test Procedure (Once Persistent S3 Is Connected)
1. Check `GET https://<backend>/api/uploads/config` → confirm `"configured": true`.
2. Log in as Organizer or Admin → go to **Create Event** (or **Edit Event**).
3. Upload a small PNG poster (`< 5 MB`) → confirm progress bar completes and success toast appears.
4. Upload a small PDF resource (`< 15 MB`, visibility `registered`).
5. Open the event page as an **unregistered student** → confirm **Resources** tab denies download (`403`).
6. Register the student for the event → confirm presigned **Preview** and **Download** succeed.
7. Delete the test resource → confirm it disappears from the UI and S3 bucket.
8. Also check `POST /api/uploads/presigned-url` with an `.exe` MIME (`400`) and a `6 MB` poster (`413`).

# CampusConnect 2.0

> **"One campus. One connected community."**  
> An end-to-end campus event discovery, noticeboard, and community management platform built for university ecosystems (inspired by **Netaji Subhas University of Technology - NSUT**).

## Live Deployment
- **Frontend (Vercel Hobby):** https://campus-connect-orpin-seven.vercel.app
- **Backend API (Render Free):** https://campusconnect-api-k9y6.onrender.com
- **Database:** MongoDB Atlas M0 Free Cluster
- **Health Check:** https://campusconnect-api-k9y6.onrender.com/api/health
- **Amazon S3 Status:** Implemented in code with AWS SDK v3 presigned URLs, **deferred / not activated in production** to keep out-of-pocket cost at ₹0. Core platform features operate normally without S3.

---

## Judge Demo Walkthrough
1. Open https://campus-connect-orpin-seven.vercel.app *(first load after idle may take ~30s while Render Free wakes up)*.
2. Browse **Events** (`/events`), search (e.g., `HackNSUT`), and filter by category.
3. Open **Noticeboard** (`/announcements`) to view pinned and categorized campus updates.
4. Click **Log in** → use a **1-Click Demo Account**:
   - **Student:** Register for an event in 1 click, view your digital SVG **QR Entry Pass**, and explore the **Student Dashboard**.
   - **Admin / Organizer:** Open **Admin Portal** (`/admin`) to view live SVG analytics, create/edit events, post/edit announcements, and toggle participant check-ins.
5. Toggle **Light / Dark mode** in the navbar.
6. Check the **Resources** tab on an event page or upload widget in event creation — cloud storage gracefully displays *"Cloud file storage is temporarily unavailable. Core campus features remain active."* (`503 S3_NOT_CONFIGURED`).

---

## Overview

**CampusConnect 2.0** builds on the original MERN event platform by adding:
- **Amazon S3 Private Media & Document Management** using AWS SDK v3 (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`) with direct browser-to-S3 presigned uploads and authorization-checked presigned downloads.
- **Campus Noticeboard & Announcements** (`/announcements`) with categories, pinned notices, search, and S3-backed PDF/image attachments.
- **Event Resources Tab** allowing organizers to attach private rulebooks, slide decks, and starter guides accessible only to registered students, organizers, and admins.
- **AWS Amplify Hosting Configuration** (`amplify.yml`) and least-privilege IAM/CORS templates (`aws/`).

---

## Key Features

### Students
- Discover, search, and filter campus events by category and timeframe.
- Concurrency-safe 1-click registration with atomic capacity enforcement and duplicate prevention.
- Digital SVG QR entry passes and personalized **Student Dashboard** with upcoming events, noticeboard updates, and recommended events.
- Access event resources (PDFs, images, slides) via short-lived Amazon S3 presigned URLs.

### Organizers & Administrators
- Full event lifecycle management (create, edit, delete) with capacity guardrails.
- Direct-to-S3 uploads for **event posters** and **event resource documents** with live progress indicators and inline previews.
- Publish categorized campus announcements with S3 attachments (admins can pin notices).
- Real-time participant rosters, check-in toggles, and SVG analytics dashboards.

---

## Tech Stack
- **Frontend**: React 18, Vite 6, React Router DOM v6, Custom Vanilla CSS Design Tokens (Light & Dark Mode)
- **Backend**: Node.js, Express.js (ES Modules), JWT + `bcryptjs`
- **Database**: MongoDB Atlas & Mongoose (with zero-config `mongodb-memory-server` dev fallback)
- **Cloud / AWS**: Amazon S3 (private bucket + SSE-S3), AWS IAM (least-privilege policy), AWS Amplify Hosting

---

## Architecture & AWS Documentation
- [`docs/ZERO_COST_DEPLOYMENT_GUIDE.md`](docs/ZERO_COST_DEPLOYMENT_GUIDE.md) — **Strict ₹0 deployment guide** (Local Dev vs Vercel + Render + MongoDB Atlas + optional persistent S3).
- [`docs/AWS_S3_BUILDER_LAB_GUIDE.md`](docs/AWS_S3_BUILDER_LAB_GUIDE.md) — Step-by-step guide mapping the AWS Skill Builder *Introduction to Amazon S3* lab to CampusConnect.
- [`docs/AWS_ARCHITECTURE.md`](docs/AWS_ARCHITECTURE.md) — Architecture diagram, presigned URL flow, security checklist, and integration status.
- [`docs/PRODUCTION_READINESS_REPORT.md`](docs/PRODUCTION_READINESS_REPORT.md) — Phase 2 security audit, fixes, and test results.
- [`aws/README.md`](aws/README.md), [`aws/iam-policy.json`](aws/iam-policy.json), [`aws/cors-config.json`](aws/cors-config.json) — Least-privilege S3/IAM/CORS templates.
- [`docs/AWS_BUILDER_CENTER_ARTICLE.md`](docs/AWS_BUILDER_CENTER_ARTICLE.md) — Draft technical article for the AWS Build & Innovation Challenge.

---

## Demo Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Campus Admin** | `admin@nsut.ac.in` | `Admin@123` |
| **Society Organizer** | `organizer@nsut.ac.in` | `Organizer@123` |
| **Student** | `student@nsut.ac.in` | `Student@123` |

---

## Local Setup

```bash
# 1. Install all dependencies
npm run install:all

# 2. Configure server environment
cp server/.env.example server/.env
# Add your MongoDB URI (optional in dev) and AWS S3 variables to enable live uploads

# 3. Run backend (port 5001) and frontend (port 5173)
npm run dev
```

### Environment Variables (`server/.env`)
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=
JWT_SECRET=<32+ character secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Amazon S3 (Private Bucket)
AWS_REGION=ap-south-1
AWS_S3_BUCKET=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_PRESIGNED_UPLOAD_TTL=300
AWS_PRESIGNED_DOWNLOAD_TTL=300
```

> **Honest fallback behavior:** If `AWS_REGION` or `AWS_S3_BUCKET` is left empty, the API remains fully operational for events, registrations, QR passes, and announcements, and honestly returns `503 S3_NOT_CONFIGURED` on presigned upload/download requests (no fake AWS responses).

---

## New API Endpoints (CampusConnect 2.0)

### AWS S3 Uploads (`/api/uploads`)
- `GET /api/uploads/config` — Non-sensitive upload policies & S3 configuration status
- `POST /api/uploads/presigned-url` — *(Organizer / Admin)* Validate metadata and issue short-lived presigned PUT URL
- `POST /api/uploads/confirm` — *(Organizer / Admin)* Verify uploaded object via `HeadObjectCommand` and mark active
- `GET /api/uploads/:id/download` — Enforce visibility (`campus`, `registered`, `staff-only`) and issue short-lived presigned GET URL
- `GET /api/uploads` — *(Organizer / Admin)* List uploaded file assets
- `DELETE /api/uploads/:id` — *(Owner / Admin)* Remove asset from MongoDB & S3

### Campus Noticeboard (`/api/announcements`)
- `GET /api/announcements` — List published announcements with search & category filters
- `GET /api/announcements/:id` — View single announcement with attachments
- `POST /api/announcements` — *(Organizer / Admin)* Publish announcement
- `PUT /api/announcements/:id` — *(Author / Admin)* Update announcement
- `DELETE /api/announcements/:id` — *(Author / Admin)* Delete announcement

---

## Verification & Scripts
```bash
npm run build      # Build frontend production bundle (client/dist)
npm run test:api   # Run existing core API integration tests (requires running server)
npm run test:aws   # Run AWS upload validation, auth & noticeboard tests (requires running server)
```

---

## Deployment (Preferred ₹0 Architecture)
- **Frontend**: Deploy `client/` on **Vercel** using existing [`client/vercel.json`](client/vercel.json). Set `VITE_API_URL` to your Render backend URL.
- **Backend**: Deploy `server/` on **Render Free Tier** using [`render.yaml`](render.yaml). Set `CLIENT_URL` to your Vercel URL.
- **Database**: **MongoDB Atlas M0 Free Cluster**.
- **Amazon S3**: Optional until a persistent authorized AWS account/bucket is connected (never use temporary AWS Builder Lab credentials in production). See [`docs/ZERO_COST_DEPLOYMENT_GUIDE.md`](docs/ZERO_COST_DEPLOYMENT_GUIDE.md).
- *(Optional alternative: [`amplify.yml`](amplify.yml) is retained if you later choose AWS Amplify Hosting.)*

---

## Author
**Amulya Garg**  
Netaji Subhas University of Technology (NSUT)

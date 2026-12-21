# CampusConnect 2.0 — Phase 2: Production Readiness & Security Audit Report

**Date:** 21 December 2026  
**Repository:** `https://github.com/amulyaverse/CampusConnect`  
**Audit Scope:** Full code, security, integration, test, and deployment-readiness audit of CampusConnect 2.0.

---

## 1. Files Inspected
- **Backend Config & Infrastructure**:
  - `server/config/s3.js`
  - `server/server.js`
  - `server/package.json`
  - `package.json`
  - `amplify.yml`
  - `aws/iam-policy.json`
  - `aws/cors-config.json`
  - `server/middleware/authMiddleware.js`
  - `server/controllers/authController.js`
- **Backend Models, Controllers & Routes**:
  - `server/models/FileAsset.js`
  - `server/models/Announcement.js`
  - `server/models/Event.js`
  - `server/controllers/uploadController.js`
  - `server/controllers/announcementController.js`
  - `server/controllers/eventController.js`
  - `server/routes/uploadRoutes.js`
  - `server/routes/announcementRoutes.js`
- **Frontend**:
  - `client/src/services/api.js`
  - `client/src/components/FileUploader.jsx`
  - `client/src/components/ResourceList.jsx`
  - `client/src/pages/AnnouncementsPage.jsx`
  - `client/src/pages/CreateEventPage.jsx`
  - `client/src/pages/EditEventPage.jsx`
  - `client/src/pages/EventDetailsPage.jsx`
  - `client/src/pages/StudentDashboard.jsx`
  - `client/src/components/Navbar.jsx`
  - `client/src/App.jsx`

---

## 2. Security Vulnerabilities & Issues Identified

| Severity | Issue | Location | Status |
| :--- | :--- | :--- | :--- |
| **High** | `confirmUpload` did not prevent re-confirming already-`active` assets (replay risk) | `server/controllers/uploadController.js` | **Fixed** (returns `409 Conflict`) |
| **High** | `confirmUpload` did not verify actual S3 `ContentType` via `HeadObjectCommand` and used `s3Meta.contentLength \|\| asset.size`, allowing 0-byte objects to fall back to client-supplied size | `server/controllers/uploadController.js` | **Fixed** (uses `??`, validates both `actualSize` and `actualMime`, deletes mismatched objects) |
| **High** | No rate limit on pending upload records / presigned URL generation per user | `server/controllers/uploadController.js` | **Fixed** (`429 Too Many Requests` at 20 pending uploads / 15 min) |
| **High** | Missing parent `eventId` / `announcementId` ownership checks in `requestPresignedUpload` and `confirmUpload` | `server/controllers/uploadController.js` | **Fixed** (only event creator / announcement author / admin may attach) |
| **High** | `createAnnouncement` & `updateAnnouncement` accepted arbitrary attachment IDs without verifying ownership, `status: 'active'`, or rejecting `staff-only` files | `server/controllers/announcementController.js` | **Fixed** (`validateAttachments()` enforces ownership, active status, and forbids `staff-only`) |
| **Medium** | Populated event/announcement attachments did not filter by `status: 'active'` or hide `staff-only` resources from non-staff viewers | `server/controllers/eventController.js`, `server/controllers/announcementController.js` | **Fixed** (`match: { status: 'active' }` + role filter) |
| **Medium** | Hardcoded JWT fallback secret was active even when `NODE_ENV=production` | `server/middleware/authMiddleware.js`, `server/controllers/authController.js` | **Fixed** (throws if `JWT_SECRET` missing in production; dev fallback preserved locally) |
| **Medium** | Abandoned `pending` `FileAsset` records stayed in MongoDB indefinitely | `server/models/FileAsset.js` | **Fixed** (added 24h partial TTL index for `status: 'pending'`) |
| **Medium** | Unescaped regex in announcement search could throw on special characters / risk ReDoS | `server/controllers/announcementController.js` | **Fixed** (`escapeRegex()` applied) |
| **Medium** | Deleting an announcement left dangling `FileAsset.announcement` references | `server/controllers/announcementController.js` | **Fixed** (unlinks `FileAsset.announcement` on delete) |
| **Medium** | `AnnouncementsPage.jsx` lacked an Edit flow and displayed Delete on announcements the organizer did not own | `client/src/pages/AnnouncementsPage.jsx` | **Fixed** (added Edit mode + owner/admin button visibility) |
| **Medium** | `server/package.json` did not define `test:api` or `test:aws` (`--prefix server` failed) | `server/package.json` | **Fixed** (added both scripts) |
| **Low** | Misleading IAM statement Sid `CampusConnectS3HeadObject` on `s3:ListBucket` | `aws/iam-policy.json` | **Fixed** (renamed to `CampusConnectS3ListScopedPrefixes`) |

### Verified Security Controls (Confirmed Passing)
- S3 bucket template keeps all 4 Block Public Access settings enabled and uses SSE-S3 (`AES256`).
- Zero AWS credentials or `@aws-sdk` imports anywhere in `client/src/` (verified via `grep`).
- Zero hardcoded AWS keys or MongoDB SRV strings in tracked files (verified via `git grep`).
- `FileAsset.toSafeJSON()` strips internal `objectKey` and `bucket` fields from API responses.
- Presigned URLs are short-lived (clamped 60–900s, default 300s).
- Client-supplied object keys are completely ignored; keys are generated server-side with `crypto.randomUUID()`.
- Display filenames are sanitized with `path.basename` and regex stripping.
- Honest `503 S3_NOT_CONFIGURED` response when `AWS_REGION` / `AWS_S3_BUCKET` are missing (zero fake AWS responses).

---

## 3. Fixes Implemented
1. Hardened `server/controllers/uploadController.js` with `isOwnerOrAdmin()`, pending-upload rate limiting (20 / 15 min), replay protection (`409` on active assets), and strict `HeadObjectCommand` size & MIME verification (`??` + S3 cleanup on mismatch).
2. Hardened `server/controllers/announcementController.js` with `escapeRegex()`, `validateAttachments()` (ownership + active + no `staff-only`), active-only population, and `FileAsset.announcement` cleanup on delete.
3. Added 24-hour partial TTL index for `status: 'pending'` in `server/models/FileAsset.js`.
4. Filtered `eventController.getEventById` populated `bannerAsset`/`resources` to `status: 'active'` and hid `staff-only` resources from non-staff viewers.
5. Required `JWT_SECRET` in production inside `server/middleware/authMiddleware.js` and `server/controllers/authController.js`.
6. Added Edit announcement flow and owner-scoped Edit/Delete actions in `client/src/pages/AnnouncementsPage.jsx`.
7. Added `test:api` and `test:aws` scripts to `server/package.json`.
8. Clarified IAM statement Sid in `aws/iam-policy.json`.

---

## 4. Tests Actually Executed & Results

| Command / Check | Result | Notes |
| :--- | :--- | :--- |
| `node --check` on `server/server.js`, `s3.js`, `uploadController.js`, `announcementController.js`, `eventController.js`, `authController.js`, `authMiddleware.js`, `FileAsset.js` | **PASSED** (exit 0) | All modules parse cleanly |
| `npm run build --prefix client` | **PASSED** (exit 0, 903ms) | `dist/index.html` (1.34 kB), CSS (29.44 kB), JS (336.45 kB) |
| `git grep` secret scan | **PASSED** | Zero hardcoded credentials in tracked files |
| `grep` frontend AWS leak scan | **PASSED** | Zero AWS keys or `@aws-sdk` imports in `client/src/` |
| In-process Node assertion suite (`s3.js`, `FileAsset.toSafeJSON()`, TTL index, Event/Announcement schemas, Express routers) | **PASSED** (exit 0) | Verified all policies, validation statuses (400/413), path-traversal stripping, key uniqueness, and non-leaking JSON |
| `npm run test:api --prefix server` | **BLOCKED BY SANDBOX** | Sandbox blocks loopback sockets (`connect EPERM 127.0.0.1:27019`) so live HTTP & `mongod` connections cannot run inside this sandbox |
| `npm run test:aws --prefix server` | **BLOCKED BY SANDBOX** | Same sandbox loopback restriction |

> Note: `/opt/homebrew/bin/mongod` **is** installed on your Mac. The live tests will run normally in your regular macOS terminal (outside the agent sandbox).

---

## 5. Remaining Issues / External Dependencies
1. **Known intentional demo behavior**: `server/controllers/authController.js` allows selecting `role` (`student`, `organizer`, `admin`) during public signup for demo/evaluator setup. Before opening the app to real public users, restrict public signup to `role: 'student'` and provision organizer/admin accounts via seed or an admin endpoint.
2. **Live AWS S3 credentials not yet attached**: Direct browser-to-S3 PUT uploads, `HeadObjectCommand` confirmations, and presigned GET downloads/previews require a real private S3 bucket and IAM credentials in `server/.env` (or IAM Role).
3. **Orphaned S3 objects from abandoned presigned PUTs**: The 24h MongoDB TTL index cleans up stale `pending` records, and an **S3 Lifecycle Rule** (delete incomplete multipart uploads after 1 day) is recommended in `aws/README.md`.
4. **Live integration test run**: Run `npm run test:api --prefix server` and `npm run test:aws --prefix server` from your local terminal to execute end-to-end HTTP checks against MongoDB.

---

## 6. Manual AWS Configuration Required
1. Create a **private** Amazon S3 bucket (all 4 Block Public Access checkboxes ON, default encryption SSE-S3 / `AES256`).
2. Paste `aws/cors-config.json` into **S3 → Permissions → CORS**, replacing `https://YOUR_CUSTOM_DOMAIN.com` and scoping `https://*.amplifyapp.com` to your exact Amplify app URL once deployed.
3. Replace `YOUR_BUCKET_NAME` in `aws/iam-policy.json`, create IAM policy `CampusConnectS3LeastPrivilegePolicy`, and attach it to your IAM User (or IAM Role).
4. Optional: Add an S3 Lifecycle rule to abort incomplete multipart uploads after 1 day.

---

## 7. Backend Deployment Requirements (Render / AWS App Runner / ECS)
AWS Amplify Hosting serves **only the frontend SPA** (`client/dist`). Deploy `server/` separately (e.g., Render via `render.yaml`):
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Required Env Vars:**
  - `NODE_ENV=production`
  - `MONGODB_URI=<MongoDB Atlas SRV URI>`
  - `JWT_SECRET=<32+ char cryptographically random string>`
  - `JWT_EXPIRES_IN=7d`
  - `CLIENT_URL=https://<your-amplify-domain>.amplifyapp.com`
  - `AWS_REGION=ap-south-1`
  - `AWS_S3_BUCKET=<your-private-bucket-name>`
  - `AWS_ACCESS_KEY_ID=<iam-user-access-key>` *(omit if using IAM Role on AWS)*
  - `AWS_SECRET_ACCESS_KEY=<iam-user-secret-key>` *(omit if using IAM Role on AWS)*
  - `AWS_PRESIGNED_UPLOAD_TTL=300`
  - `AWS_PRESIGNED_DOWNLOAD_TTL=300`

---

## 8. Frontend Deployment Requirements (AWS Amplify Hosting)
- Connect GitHub repo `https://github.com/amulyaverse/CampusConnect`.
- Amplify automatically picks up root **`amplify.yml`** (`appRoot: client`, `npm ci`, `npm run build`, artifact directory `dist`, security headers).
- Set Amplify Environment Variable:
  - `VITE_API_URL=https://<your-deployed-backend-url>`
- Do **not** add any AWS credentials to Amplify frontend environment variables.

---

## 9. Exact Commands to Run Locally
```bash
# 1. Start both backend (5001) and frontend (5173) using zero-config embedded MongoDB
npm run dev

# 2. In a second terminal, run BOTH real API verification suites
npm run test:api --prefix server
npm run test:aws --prefix server

# 3. Verify production frontend build
npm run build --prefix client
```

*(Alternative using your locally installed Homebrew MongoDB if desired:)*
```bash
brew services start mongodb-community
MONGODB_URI=mongodb://127.0.0.1:27017/campusconnect npm run dev
```

# CampusConnect 2.0 — AWS Architecture & Security Design

## Architecture Overview

```mermaid
flowchart LR
    U["Student / Organizer / Admin Browser"] -->|HTTPS| FE["Vercel Hobby (React + Vite SPA)"]
    U -->|"HTTPS API + JWT"| API["Render Free Tier (Node.js + Express)"]
    API -->|"Mongoose ODM"| DB[("MongoDB Atlas M0 Free\nUsers, Events, Registrations,\nAnnouncements, FileAsset Metadata")]
    API -->|"AWS SDK v3\nGenerate Presigned URLs"| S3[("Amazon S3\nPrivate Bucket (SSE-S3 / AES-256)\nPosters, PDFs, Attachments")]
    U -->|"Direct PUT / GET\nShort-lived Presigned URL"| S3
```

## Why This Architecture?
- **Preserves existing strengths**: MongoDB remains the system of record for relational-like event documents, compound uniqueness indexes (`{ user: 1, event: 1 }`), and atomic seat reservation (`$expr: { $lt: ['$registeredCount', '$capacity'] }`).
- **Offloads heavy binary traffic from Express**: Instead of buffering multi-megabyte PDFs and posters through the Node.js API server, the browser uploads and downloads directly against **Amazon S3** using short-lived **presigned URLs** (`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`).
- **Keeps the S3 bucket completely private**: All 4 S3 Block Public Access settings stay enabled. No public-read bucket policies exist.

## Presigned Upload & Authorized Download Flow

### Upload (`event-poster`, `event-resource`, `announcement-attachment`)
1. Authenticated organizer or admin selects a file in `FileUploader.jsx`.
2. Frontend calls `POST /api/uploads/presigned-url` with `{ fileName, mimeType, size, category, eventId?, announcementId?, visibility? }`.
3. Backend (`server/controllers/uploadController.js`):
   - Enforces JWT authentication + role authorization (`organizer` or `admin`).
   - Validates `category`, `mimeType`, and `size` against `UPLOAD_POLICIES` in `server/config/s3.js`.
   - Ignores any client-supplied object key and generates a unique server-controlled key:
     `<prefix>/<year>/<month>/<ownerId>/<uuid>.<ext>`
   - Creates a `pending` `FileAsset` metadata document in MongoDB.
   - Issues a short-lived presigned `PutObjectCommand` URL (default 300s, SSE-S3 `AES256`).
4. Frontend uploads the file **directly to Amazon S3** via `XMLHttpRequest` with live progress reporting (`uploadApi.putFileToS3`).
5. Frontend calls `POST /api/uploads/confirm` with `{ fileId, eventId?, announcementId? }`.
6. Backend calls `HeadObjectCommand` to verify the object genuinely exists in S3 and re-validates its byte size before marking the `FileAsset` `active` and linking it to the Event/Announcement.

### Authorized Download / Preview
1. Client requests `GET /api/uploads/:id/download` (or `?download=true`).
2. Backend checks asset visibility:
   - `campus`: readable by campus visitors (e.g., event posters, published announcement attachments).
   - `registered`: requires an authenticated user with an active `Registration` for the linked event (or `organizer`/`admin` role).
   - `staff-only`: restricted strictly to `organizer` and `admin`.
3. If authorized, backend returns a short-lived presigned `GetObjectCommand` URL (default 300s).

## AWS Services Used

| Service | Purpose | Configuration |
| :--- | :--- | :--- |
| **Amazon S3** | Private storage for event posters, PDFs, rulebooks, and announcement attachments (SSE-S3 `AES256`) | Block Public Access ON, CORS scoped to local dev + Vercel origin ([`aws/cors-config.json`](../aws/cors-config.json)) |
| **AWS IAM** | Least-privilege credentials scoped strictly to `events/*` and `announcements/*` prefixes | Policy template: [`aws/iam-policy.json`](../aws/iam-policy.json) |
| **AWS Amplify Hosting** | *Optional alternative* build spec retained in repo (`amplify.yml`) | Preferred ₹0 deployment uses existing **Vercel** (`client/vercel.json`) |

## Zero-Cost Deployment Architecture (Frontend vs Backend)

> **Important:** Full details and free-tier limitations are documented in [`docs/ZERO_COST_DEPLOYMENT_GUIDE.md`](./ZERO_COST_DEPLOYMENT_GUIDE.md). Do **not** use temporary AWS Builder Lab credentials for production.

- **Frontend (Preferred ₹0):** Deploy via **Vercel** using existing [`client/vercel.json`](../client/vercel.json). Set `VITE_API_URL` to your deployed backend URL.
- **Backend (Preferred ₹0):** Deploy via **Render** free tier using [`render.yaml`](../render.yaml). Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel domain), and optional persistent `AWS_*` variables when connected.
- **Database (Preferred ₹0):** **MongoDB Atlas** M0 free cluster.

## Integration Status (Honest Check)
- Code, validation, security checks, and unit assertions for S3 presigned uploads/downloads are **implemented locally**.
- **Live persistent AWS S3 connection has NOT yet been tested** (pending persistent authorized AWS account/bucket after the AWS Skill Builder S3 lab). When unconfigured, endpoints return `503 S3_NOT_CONFIGURED`.

## Security Checklist
- [x] Private S3 bucket with all public access blocked.
- [x] Zero AWS credentials exposed to React/Vite frontend (`VITE_*` vars contain only `VITE_API_URL`).
- [x] Server-side MIME type and byte-size validation on both presign and confirm (`HeadObjectCommand`).
- [x] Non-guessable UUID object keys generated exclusively on the server.
- [x] Display filenames sanitized with `path.basename` and regex stripping.
- [x] Short-lived presigned URLs (configurable 60–900 seconds, default 300s).
- [x] `.env` excluded in `.gitignore`.
- [x] CORS explicitly allows `.amplifyapp.com`, configured `CLIENT_URL`, and local dev ports.
- [x] Honest `503 S3_NOT_CONFIGURED` response when AWS env vars are missing — zero fake/mock AWS responses in production code.

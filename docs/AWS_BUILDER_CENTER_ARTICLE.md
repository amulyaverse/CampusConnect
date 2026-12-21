# Building CampusConnect 2.0: Transforming Campus Event Management with React, Node.js and Amazon S3

*Draft technical article prepared for the AWS Build & Innovation Challenge.*

---

## 1. The Problem
Collegiate campuses run on dozens of student societies, technical clubs, hackathons, and workshops. Yet students still juggle scattered WhatsApp forwards, disconnected Google Forms, broken Drive links for event rulebooks, and manual gate check-ins. Organizers lack a single place to distribute event posters and participant resources safely, and administrators have limited visibility across campus events.

## 2. The Motivation Behind CampusConnect
**CampusConnect** started as a MERN platform built for university ecosystems (inspired by NSUT). It solved core event discovery, atomic race-condition-safe registration, digital SVG QR entry passes, and real-time check-in analytics.

For **CampusConnect 2.0** (*"One campus. One connected community."*), the goal was to turn the existing app into a cloud-ready platform with real **Amazon S3** document & media management, a centralized campus noticeboard, and **AWS Amplify Hosting** — without throwing away working code or rewriting the database just for the sake of adding services.

## 3. The Architecture
```
Student / Organizer / Admin
            │
            ▼
Vercel (React 18 + Vite)          ← Zero-cost frontend hosting
            │  HTTPS API + JWT
            ▼
Render Free Tier (Express API) ──► MongoDB Atlas M0 Free
            │                      (Users, Events, Registrations,
            │ AWS SDK v3            Announcements, FileAsset metadata)
            ▼
Amazon S3 (Private Bucket, SSE-S3 AES-256)
(Direct browser PUT/GET via short-lived presigned URLs)
```
*Note: `amplify.yml` is also included as an optional alternative, while Vercel + Render + MongoDB Atlas M0 keeps hosting strictly within a ₹0 target.*

## 4. The Existing Application
Before adding AWS services, we audited the entire repository:
- **Backend**: Express 4.21 (ES Modules), Mongoose 8.9, JWT + `bcryptjs`, `mongodb-memory-server` zero-config dev fallback, atomic seat reservations, compound unique index `{ user: 1, event: 1 }`.
- **Frontend**: React 18, Vite 6, React Router v6, custom CSS design tokens with light/dark mode, SVG QR passes, SVG analytics charts.
- **Gaps Found**: Event posters were only raw URLs, there was no way to upload PDFs/rulebooks or verify access for registered students, there was no centralized noticeboard/announcement system, and CORS/deployment configs did not yet target AWS Amplify Hosting.

## 5. Why Amazon S3 Was Selected
We deliberately kept **MongoDB** for structured documents, search indexes, and atomic registrations rather than doing an unnecessary migration to DynamoDB. For binary media and documents (event posters, rulebook PDFs, slide decks, announcement attachments), **Amazon S3** was the natural fit:
- Keeps heavy file payloads off the Express server.
- Enables private-by-default storage with server-side encryption (`AES256`).
- Supports direct browser uploads and downloads through short-lived presigned URLs.

## 6. Secure Presigned URL Implementation
Using **AWS SDK v3** (`@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`), `server/config/s3.js` implements:
- Category-based policies (`event-poster`, `event-resource`, `announcement-attachment`) with strict MIME allowlists and byte-size limits.
- Server-generated object keys (`<prefix>/<year>/<month>/<ownerId>/<uuid>.<ext>`) — client-supplied keys are never trusted.
- Filename sanitization via `path.basename` and character stripping.
- Short-lived presigned PUT and GET URLs (default 300 seconds, clamped between 60 and 900 seconds).
- Post-upload verification via `HeadObjectCommand` to confirm the file exists in S3 and re-check its byte size before marking the `FileAsset` metadata record `active`.

## 7. Backend Integration
We added two clean, modular subsystems following existing repository conventions:
- **Uploads (`/api/uploads`)**:
  - `GET /api/uploads/config` — exposes non-sensitive policies and honest `configured` status.
  - `POST /api/uploads/presigned-url` — organizer/admin only; validates metadata, creates `pending` `FileAsset`, returns presigned PUT URL.
  - `POST /api/uploads/confirm` — verifies ownership and confirms existence in S3 via `HeadObjectCommand`.
  - `GET /api/uploads/:id/download` — enforces visibility rules (`campus`, `registered`, `staff-only`) before issuing a short-lived presigned GET URL.
  - `DELETE /api/uploads/:id` — owner/admin deletion from both S3 and MongoDB.
- **Announcements (`/api/announcements`)**:
  - Full campus noticeboard CRUD with categories, pinned notices (admin), search, and S3 `FileAsset` attachments.

## 8. Frontend Implementation
- **`FileUploader.jsx`**: Drag-and-drop uploader with client-side pre-validation, image preview, live upload progress via `XMLHttpRequest` to S3, honest warning banner when S3 is not yet configured on the server, and clear success/error states.
- **`ResourceList.jsx`**: Clean resource viewer with file type icons, visibility badges (`Campus`, `Registered Only`, `Staff Only`), inline PDF/image preview modal via presigned URL, and download/delete actions.
- **Integrated Flows**: Added poster and resource uploads to `CreateEventPage` and `EditEventPage`, a **Resources** tab to `EventDetailsPage`, a full **Campus Noticeboard** at `/announcements`, and a noticeboard preview section in `StudentDashboard`.

## 9. Security Considerations
- **Private Bucket**: Block Public Access stays enabled; zero public-read policies.
- **Least-Privilege IAM**: Policy in `aws/iam-policy.json` restricts actions to `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:AbortMultipartUpload`, and prefix-scoped `s3:ListBucket` on `events/*` and `announcements/*`.
- **No Frontend Secrets**: Only `VITE_API_URL` is exposed to the React bundle.
- **No Fake AWS Responses**: If `AWS_REGION` or `AWS_S3_BUCKET` is missing, the backend honestly returns `503 S3_NOT_CONFIGURED`.
- **CORS Isolation**: `aws/cors-config.json` and `server/server.js` explicitly restrict origins to local dev, configured `CLIENT_URL`, and `.amplifyapp.com`.

## 10. Deployment Process & Testing Status
- **Environment A (Local Development)**: Works out of the box with zero-config embedded MongoDB (`npm run dev`). AWS S3 is optional (`AWS_S3_BUCKET` blank returns `503 S3_NOT_CONFIGURED`).
- **Environment B (Zero-Cost Production Target)**: Frontend on **Vercel** (`client/vercel.json`), backend on **Render Free Tier** (`render.yaml`), database on **MongoDB Atlas M0 Free**.
- **Current Integration Status**: All backend S3 SDK v3 code, security controls, frontend uploader/viewer components, and documentation are implemented and build-verified locally. **A live persistent AWS S3 bucket connection has not yet been executed** — it will be attached and tested after completing the AWS Skill Builder *Introduction to Amazon S3* lab using a persistent authorized AWS account (never temporary lab credentials).

## 11. Challenges and Solutions
- **Avoiding Fake Uploads Without Credentials**: Instead of mocking S3 responses, we built a real `isS3Configured()` gate returning `503 S3_NOT_CONFIGURED` and surfaced that state clearly in the UI.
- **Keeping Hosting Strictly at ₹0**: Preserved existing Vercel + Render + MongoDB Atlas M0 configs rather than introducing EC2/RDS/NAT Gateway charges.
- **Enforcing Private Resource Access**: By linking `FileAsset.event` to `Registration` lookups on `/api/uploads/:id/download`, unregistered students receive `403 Forbidden` even if they guess a file ID.
- **Preventing Stale/Abused Presigned Uploads**: Added replay protection (`409` on already-active assets), `HeadObjectCommand` checks for both `Content-Length` and `Content-Type`, a per-user pending upload limit (20 / 15 min), and a 24h TTL index for abandoned pending records.

## 12. Future Improvements
- Add S3 Object Lifecycle policies to clean up abandoned multipart uploads and orphaned assets automatically.
- Migrate backend hosting from Render to AWS App Runner or ECS with IAM Task Roles (removing static access keys completely).
- Add Amazon CloudFront signed cookies/URLs if campus-wide static media caching becomes necessary.
- Add automated virus/malware scanning via S3 event notifications + AWS Lambda before marking uploaded PDFs active.

---

> *Status note: This article accurately reflects the implemented code and security controls as of December 2026. Live S3 upload screenshots and verified deployment metrics should be added only after connecting a persistent authorized AWS bucket and testing end-to-end.*

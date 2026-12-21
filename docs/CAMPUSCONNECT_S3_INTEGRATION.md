# CampusConnect 2.0 — Amazon S3 Integration Reference

> **Environment notice:** The bucket below (`reportbucket-280891505056` in `us-east-1`) belongs to a **temporary AWS Skill Builder learning lab**. It is used strictly for isolated practice and validation — never as permanent production infrastructure.

---

## 1. Existing Implementation Status

| Layer | File | Status |
| :--- | :--- | :--- |
| S3 config & AWS SDK v3 client | `server/config/s3.js` | Implemented — supports AWS SDK v3 default credential provider chain (IAM role / SSO / profile / env keys), SHA-256 cache invalidation, strict MIME/size policies, SSE-S3 `AES256`, short TTL (60–900s) |
| Upload/download controller | `server/controllers/uploadController.js` | Implemented — presigned PUT, `HeadObjectCommand` confirm (`Content-Length` + `Content-Type`), replay guard (`409`), pending rate limit (`429`), visibility auth (`campus`, `registered`, `staff-only`), ownership checks, safe `502`/`503` errors |
| Upload routes | `server/routes/uploadRoutes.js` | Implemented — `/api/uploads/config`, `/presigned-url`, `/confirm`, `/:id/download`, `/`, `/:id` |
| Metadata model | `server/models/FileAsset.js` | Implemented — `toSafeJSON()` strips `objectKey`/`bucket`; 24h partial TTL index for abandoned `pending` records |
| Frontend API & components | `client/src/services/api.js`, `FileUploader.jsx`, `ResourceList.jsx` | Implemented — direct browser-to-S3 PUT with progress bar, inline image/PDF preview modal, presigned downloads, honest unconfigured banner |
| Pages integrated | `CreateEventPage.jsx`, `EditEventPage.jsx`, `EventDetailsPage.jsx`, `AnnouncementsPage.jsx` | Implemented — poster uploads, event resources tab, noticeboard attachments & owner-scoped edit/delete |
| Standalone S3 smoke test | `server/scripts/test-s3-connection.js` | Implemented — tests `PutObject` → `HeadObject` → presigned `GetObject` → `DeleteObject` without altering bucket permissions or `new-report.png` |

---

## 2. CampusConnect Object-Key Structure

All object keys are generated **server-side** using `crypto.randomUUID()` and safe MIME-derived extensions (never trusting client filenames or client-supplied keys):

```text
campusconnect/events/posters/<YYYY>/<MM>/<ownerId>/<uuid>.<ext>
campusconnect/resources/events/<YYYY>/<MM>/<ownerId>/<uuid>.<ext>
campusconnect/announcements/attachments/<YYYY>/<MM>/<ownerId>/<uuid>.<ext>
```

Corresponding least-privilege IAM resource ARNs in [`aws/iam-policy.json`](../aws/iam-policy.json):
- `arn:aws:s3:::YOUR_BUCKET_NAME/campusconnect/events/*`
- `arn:aws:s3:::YOUR_BUCKET_NAME/campusconnect/announcements/*`
- `arn:aws:s3:::YOUR_BUCKET_NAME/campusconnect/resources/*`

---

## 3. AWS Credential Handling (Default Provider Chain)

`getS3Client()` in `server/config/s3.js` follows AWS SDK v3 best practices:
- **On AWS (e.g., EC2 / ECS / App Runner with IAM Role):** Omit `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. The SDK automatically resolves temporary credentials from the attached **IAM Role**.
- **In an authorized persistent non-AWS environment (e.g., Render):** Provide `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` via backend environment variables only.
- **Partial keys rejected:** `isS3Configured()` returns `false` if only one of `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` is set.
- **Never in frontend:** `client/` contains zero AWS credentials or `@aws-sdk` imports.

---

## 4. Documented Lab Environment Example (No Secrets / No Tokens)

For isolated testing inside an authorized lab session (**do not commit `.env` or paste temporary lab tokens into production**):

```env
AWS_REGION=us-east-1
AWS_S3_BUCKET=reportbucket-280891505056
```

Optional tuning (defaults are 300 seconds):
```env
AWS_PRESIGNED_UPLOAD_TTL=300
AWS_PRESIGNED_DOWNLOAD_TTL=300
```

---

## 5. Exact Testing Commands

### A. Local Development (Zero Cost, No AWS Credentials Required)
```bash
npm run dev
# Second terminal:
npm run test:api --prefix server
npm run test:aws --prefix server
npm run build --prefix client
```

### B. Testing Against the Lab Bucket Using a Permitted EC2 IAM Role
Because temporary AWS Skill Builder lab roles normally **cannot** be accessed from your local machine, run the standalone smoke test on an authorized EC2 instance that already has the lab's permitted IAM role attached (no static keys needed):

```bash
# On the authorized lab EC2 instance (with repo cloned & server deps installed):
AWS_REGION=us-east-1 AWS_S3_BUCKET=reportbucket-280891505056 node server/scripts/test-s3-connection.js
```

This script:
1. Uploads a tiny text object under `campusconnect/resources/events/...` with `AES256`.
2. Verifies it via `HeadObjectCommand`.
3. Generates a short-lived presigned GET URL and downloads it back to compare bytes.
4. Deletes only the test object it created (never touches `new-report.png` and never alters bucket ACLs).

---

## 6. What Still Requires a Persistent AWS Environment
- Permanent private S3 bucket in your own authorized AWS account (replacing `reportbucket-280891505056`).
- Least-privilege IAM user or IAM role scoped to `campusconnect/events/*`, `campusconnect/announcements/*`, and `campusconnect/resources/*`.
- CORS configured on the persistent bucket using [`aws/cors-config.json`](../aws/cors-config.json) with your exact Vercel production URL.
- Live browser end-to-end test: presigned PUT from `FileUploader.jsx` → `HeadObjectCommand` confirm → preview/download via `ResourceList.jsx` → delete.
- AWS Billing Budget alert set to protect the ₹0 target.

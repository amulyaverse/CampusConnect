# AWS Skill Builder Lab Guide: Amazon S3 for CampusConnect 2.0

**Course:** *Introduction to Amazon Simple Storage Service (S3)* (AWS Skill Builder)  
**Budget rule:** ₹0 — AWS Builder Labs are temporary sandbox environments for learning and practice only.

> **Critical Warning:** Never use temporary AWS Builder Lab credentials, session tokens, or lab buckets for CampusConnect's permanent production deployment. Lab resources are automatically destroyed when the lab timer expires.

---

## How Each Lab Exercise Maps to CampusConnect 2.0

### 1. Creating an S3 Bucket
- **What to do in the lab:** Create a general-purpose S3 bucket using a unique name (e.g. `campusconnect-lab-<random-suffix>`). Keep default private settings.
- **What it means:** An S3 bucket is a top-level logical container for storing objects (files) inside a specific AWS Region.
- **How CampusConnect uses it:** CampusConnect stores all event posters, PDFs, rulebooks, and announcement attachments inside a single private bucket referenced by `AWS_S3_BUCKET` in `server/.env` (never in frontend code).
- **Lab vs Production:** **Production-relevant concept**, **learning-only resource**. In production, you must create a persistent bucket in your own authorized AWS account.
- **Security precautions:** Never create a bucket with public access enabled. Avoid embedding sensitive words or credentials in bucket names.
- *If the lab restricts bucket creation:* Use the pre-provisioned lab bucket provided by the lab instructions instead.

### 2. Understanding Bucket Names and AWS Regions
- **What to do in the lab:** Note the globally unique bucket name rule (lowercase letters, numbers, hyphens; 3–63 chars) and check which Region the lab bucket is created in (often `us-east-1` or `us-west-2` in labs).
- **What it means:** Bucket names share a global namespace across all AWS accounts, while the bucket itself lives in one chosen AWS Region (which affects latency and data residency).
- **How CampusConnect uses it:** `server/config/s3.js` reads both `AWS_S3_BUCKET` and `AWS_REGION` to construct the `S3Client` and sign presigned URLs for the exact region. For an India-based campus deployment, `ap-south-1` (Mumbai) gives the lowest latency.
- **Lab vs Production:** **Production-relevant.** Mismatching `AWS_REGION` causes presigned URL signature/redirect errors.
- **Security precautions:** Keep the backend configured with the exact region of the bucket so requests don't leak across regions.
- *If the lab restricts Region selection:* Always use the Region pre-selected by the lab console (check the top-right Region selector).

### 3. Uploading and Retrieving Objects
- **What to do in the lab:** Upload a small sample image (`.png`/`.jpg`) and a sample PDF (`.pdf`). Open the object summary and test downloading/opening it from the console (and try opening the raw Object URL in an incognito tab to observe `AccessDenied` on a private bucket).
- **What it means:** S3 stores immutable objects (file bytes + metadata such as `Content-Type` and `ETag`). Opening the raw URL fails when the bucket is private.
- **How CampusConnect uses it:** Instead of exposing raw S3 URLs or proxying large files through Express, `server/controllers/uploadController.js` generates short-lived **presigned PUT URLs** for direct browser upload and **presigned GET URLs** for authorized viewing/downloading.
- **Lab vs Production:** **Directly mirrors production.** Test the incognito-tab `AccessDenied` check — that proves your bucket is properly private.
- **Security precautions:** Do not click "Make public" to fix `AccessDenied`. Use presigned URLs instead.
- *If the lab restricts console downloads:* Use the lab's AWS CloudShell/CLI (`aws s3 cp`) if available to verify retrieval.

### 4. Understanding Object Keys and Prefixes
- **What to do in the lab:** Create folders in the console (e.g. `events/posters/`, `events/resources/`, `announcements/attachments/`) and upload files inside them. Observe the full **Object Key** (e.g. `events/posters/sample.png`).
- **What it means:** S3 is a flat key-value store; "folders" are simply `/` prefixes inside the object key string.
- **How CampusConnect uses it:** `generateObjectKey()` in `server/config/s3.js` builds non-guessable, server-controlled keys:
  ```text
  events/posters/2026/12/<userId>/<uuid>.png
  events/resources/2026/12/<userId>/<uuid>.pdf
  announcements/attachments/2026/12/<userId>/<uuid>.pdf
  ```
  Client-supplied keys and filenames are never used as S3 keys.
- **Lab vs Production:** **Production-relevant.** Prefix design enables least-privilege IAM policies scoped to `events/*` and `announcements/*`.
- **Security precautions:** Never construct S3 keys directly from user-supplied filenames (prevents path traversal and key overwrite attacks).

### 5. Understanding Block Public Access
- **What to do in the lab:** Open **Permissions → Block public access (bucket settings)** and confirm all four settings are **ON**.
- **What it means:** S3 Block Public Access acts as a hard safety guard overriding any ACL or bucket policy that tries to make objects publicly readable.
- **How CampusConnect uses it:** CampusConnect **requires** all 4 Block Public Access settings to remain ON. Authorized access happens strictly through `GET /api/uploads/:id/download` after verifying user role / event registration.
- **Lab vs Production:** **Mandatory for production.**
- **Security precautions:** Never disable Block Public Access to solve CORS or image preview errors — fix the presigned URL or CORS rule instead.
- *If the lab instructs you to temporarily test public access:* Do so only inside the isolated lab bucket, verify how it behaves, and immediately re-enable Block Public Access. **Never** replicate public access in CampusConnect.

### 6. Bucket Policies and IAM Permissions
- **What to do in the lab:** Inspect **Permissions → Bucket policy** and check what IAM permissions your lab role has (in AWS Builder Labs, you usually cannot create new IAM users).
- **What it means:** Bucket policies attach to the S3 resource; IAM policies attach to users/roles making API calls. Both follow least privilege.
- **How CampusConnect uses it:** The backend uses the least-privilege IAM policy in [`aws/iam-policy.json`](../aws/iam-policy.json):
  - `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`, `s3:AbortMultipartUpload` **only** on `events/*` and `announcements/*`
  - `s3:ListBucket` **only** with `StringLike` prefix condition for `events/*` and `announcements/*`
  - No public-read bucket policy is used.
- **Lab vs Production:** **Production-relevant concept.**
- **Security precautions:** Never attach `AmazonS3FullAccess` or `Action: "*"` to an application user.
- *If the lab blocks IAM policy editing:* Simply review [`aws/iam-policy.json`](../aws/iam-policy.json) locally and practice reading the lab's existing policy JSON instead.

### 7. CORS Configuration
- **What to do in the lab:** Open **Permissions → Cross-origin resource sharing (CORS)** and inspect how JSON CORS rules specify `AllowedOrigins`, `AllowedMethods`, and `AllowedHeaders`.
- **What it means:** Browsers block direct `PUT`/`GET` requests from a frontend origin (e.g. `http://localhost:5173` or `https://your-app.vercel.app`) to `*.s3.<region>.amazonaws.com` unless S3 returns matching CORS headers.
- **How CampusConnect uses it:** [`aws/cors-config.json`](../aws/cors-config.json) allows `PUT`, `GET`, and `HEAD` from local dev ports and your Vercel production origin, with `Content-Type` and `x-amz-server-side-encryption` headers and `ExposeHeaders: ["ETag"]`.
- **Lab vs Production:** **Production-relevant.** Required for `FileUploader.jsx` direct browser-to-S3 uploads.
- **Security precautions:** Never use `"AllowedOrigins": ["*"]` with sensitive authenticated upload workflows. Replace the placeholder Vercel URL with your exact deployed domain in production.
- *If the lab disables CORS editing:* Save [`aws/cors-config.json`](../aws/cors-config.json) as your ready-to-paste template for your persistent bucket later.

### 8. Encryption
- **What to do in the lab:** Check **Properties → Default encryption** and confirm **Server-side encryption with Amazon S3 managed keys (SSE-S3)** is enabled.
- **What it means:** S3 encrypts object bytes at rest using AES-256 automatically and decrypts them transparently on authorized reads.
- **How CampusConnect uses it:** `createPresignedUploadUrl()` in `server/config/s3.js` explicitly signs `ServerSideEncryption: 'AES256'`, and `FileUploader.jsx` sends `x-amz-server-side-encryption: AES256` on every upload.
- **Lab vs Production:** **Mandatory for production** (SSE-S3 has **no extra AWS KMS key cost** — ideal for a ₹0 budget).
- **Security precautions:** Prefer SSE-S3 over customer-managed AWS KMS keys on a strict ₹0 budget, since KMS keys incur monthly charges.

### 9. Object Versioning
- **What to do in the lab:** Inspect **Properties → Bucket Versioning** (enabled/suspended). If permitted, upload two versions of a tiny text file with the same key and view the version history.
- **What it means:** Versioning preserves previous copies of overwritten or deleted objects.
- **How CampusConnect uses it:** Because CampusConnect uses unique UUID keys for every upload, objects are never overwritten in place. Versioning is **optional** for CampusConnect and should be used cautiously on a ₹0 budget because old versions still count toward total storage.
- **Lab vs Production:** **Learning-focused / optional for production.**
- **Security precautions:** If you ever enable versioning in a real bucket, add a lifecycle rule to expire noncurrent versions so storage costs cannot grow silently.

### 10. Deleting Objects and Buckets
- **What to do in the lab:** Delete the test objects you uploaded, empty the bucket (including any delete markers if versioning was enabled), and delete the test bucket if created by you.
- **What it means:** S3 requires a bucket to be completely empty before deletion. Deleting objects frees storage so nothing accumulates unexpectedly.
- **How CampusConnect uses it:** `DELETE /api/uploads/:id` calls `deleteS3Object(asset.objectKey)`, unlinks references from `Event` / `Announcement`, and marks the MongoDB `FileAsset` record as `deleted`.
- **Lab vs Production:** **Production-relevant lifecycle habit.**
- **Security precautions:** Always test deletion against non-production objects first. In a persistent bucket, configure a lifecycle rule to abort incomplete multipart uploads after 1 day.

---

## Pre-Lab Checklist (Do Before Clicking "Start Lab")
- [x] `server/config/s3.js` reviewed and ready
- [x] `aws/iam-policy.json` least-privilege template ready
- [x] `aws/cors-config.json` ready for local dev + Vercel
- [x] `server/.env.example` documents exact S3 env vars (never commit `.env`)

## After the Lab
- Do **not** paste temporary lab credentials into Render or GitHub.
- Keep local development running cleanly without AWS credentials (`AWS_S3_BUCKET=` blank).
- Connect a **persistent, authorized AWS account** only when you are ready to verify live S3 uploads under a verified free-cost arrangement.

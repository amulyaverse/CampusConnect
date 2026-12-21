# CampusConnect 2.0 — Next Deployment Steps (₹0 Strategy)

> **Important:** The lab bucket (`reportbucket-280891505056`) and `EC2InstanceProfileRole` belong to a **temporary AWS Skill Builder lab**. Do **not** deploy production pointing at temporary lab resources, and do **not** assume Render can use `EC2InstanceProfileRole`.

---

## Step 1 — Run Full Local Backend Verification (Mac Terminal)
```bash
npm run dev
# In a second terminal:
npm run test:api --prefix server
npm run test:aws --prefix server
```

## Step 2 — Optional: Run S3 Smoke Test Inside the Lab EC2 (While Lab Is Active)
On the lab EC2 instance with `EC2InstanceProfileRole` attached (no static keys):
```bash
AWS_REGION=us-east-1 AWS_S3_BUCKET=reportbucket-280891505056 node server/scripts/test-s3-connection.js
```
This tests `PutObject` → `HeadObject` → presigned `GET` → `DeleteObject` under `campusconnect/resources/events/...` without modifying bucket permissions or `new-report.png`.

## Step 3 — Deploy Core App at ₹0 (No Lab Dependencies)
1. **Database:** MongoDB Atlas **M0 Free** cluster (512 MB limit, may pause after inactivity).
2. **Backend:** **Render Free Web Service** ([`render.yaml`](../render.yaml)):
   - Root: `server`, Build: `npm install`, Start: `npm start`, Health: `/api/health`
   - Env vars: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (32+ chars), `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://<your-project>.vercel.app`
   - Leave `AWS_S3_BUCKET` blank until your persistent AWS bucket is ready.
3. **Frontend:** **Vercel Hobby** ([`client/vercel.json`](../client/vercel.json)):
   - Root: `client`, Build: `npm run build`, Output: `dist`
   - Env var: `VITE_API_URL=https://<your-render-service>.onrender.com` (never put AWS secrets here).

## Step 4 — Connecting Persistent Amazon S3 (When Ready)
1. Create a **persistent private S3 bucket** in your own authorized AWS account (Block Public Access: all 4 ON, default encryption: SSE-S3 `AES256`).
2. Apply [`aws/cors-config.json`](../aws/cors-config.json) with your exact Vercel origin.
3. Create least-privilege IAM policy from [`aws/iam-policy.json`](../aws/iam-policy.json) (replace `YOUR_BUCKET_NAME`) and attach to a dedicated IAM user (for Render) or IAM role (if hosted on AWS).
4. Set a **Billing Budget Alert** in AWS Billing Console to protect your ₹0 target.
5. Add `AWS_REGION`, `AWS_S3_BUCKET`, and credentials (only if non-AWS host) to Render, redeploy, and test the real browser flow:
   - `GET /api/uploads/config` returns `"configured": true`
   - Upload poster + PDF resource → verify progress bar & `HeadObjectCommand` confirm
   - Verify unregistered student gets `403` on `registered`-only resource
   - Register student → verify preview & download succeed
   - Delete test resource → verify removal from S3 and MongoDB

## Free / Zero-Cost Backend Hosting Alternatives for AWS Role Access
| Option | Can Assume AWS IAM Role Directly? | ₹0 Status & Key Limitation |
| :--- | :--- | :--- |
| **Render Free Tier** (Current preferred) | **No** (needs static least-privilege IAM user keys) | Free tier sleeps on inactivity; monthly hour caps |
| **AWS EC2 / ECS / App Runner** | **Yes** (native IAM role, no static keys) | **Not guaranteed ₹0 long-term** — EC2/IPv4/ECS/App Runner can incur charges once free-tier credits/period expire |
| **AWS Lambda + API Gateway** | **Yes** (native execution role) | Free-tier request caps exist, but requires refactoring Express (`server.js`) and careful MongoDB connection pooling |

**Recommendation for ₹0:** Keep **Vercel + Render Free + MongoDB Atlas M0** now, and add a **persistent private S3 bucket** with least-privilege IAM credentials and a strict billing alert once your own AWS account is ready.

## Step 5 — Final Security Checklist Before Public Submission
- [ ] Restrict public signup `role` in `server/controllers/authController.js` to `'student'` before opening to real public users.
- [ ] Capture live screenshots and update [`docs/AWS_BUILDER_CENTER_ARTICLE.md`](./AWS_BUILDER_CENTER_ARTICLE.md) only with verified metrics.
- [ ] Confirm `.env` and credentials are absent from `git status`.

# AWS Setup Guide for CampusConnect 2.0

This folder contains least-privilege AWS configuration templates for **Amazon S3** and **AWS IAM**.

## 1. Create a Private Amazon S3 Bucket
1. Open the AWS Console → **Amazon S3** → **Create bucket**.
2. Choose a globally unique bucket name, e.g. `campusconnect-media-2026-<your-account-id>`.
3. Select your preferred AWS Region (e.g. `ap-south-1` for lowest latency in India).
4. **Block Public Access**: Leave **all 4 checkboxes ENABLED** (do NOT allow public read).
5. **Default encryption**: Server-side encryption with Amazon S3 managed keys (**SSE-S3 / AES-256**).
6. Click **Create bucket**.

## 2. Configure Bucket CORS
In your bucket → **Permissions** → **Cross-origin resource sharing (CORS)** → **Edit**:
Paste the contents of [`cors-config.json`](./cors-config.json) and replace `https://YOUR_CUSTOM_DOMAIN.com` with your actual deployed frontend origin (or keep `https://*.amplifyapp.com` scoped to your exact Amplify app URL).

## 3. Create a Least-Privilege IAM Policy & User (or Role)
1. Replace `YOUR_BUCKET_NAME` in [`iam-policy.json`](./iam-policy.json) with your actual bucket name.
2. Open **IAM** → **Policies** → **Create policy** → **JSON** and paste the policy.
3. Name it `CampusConnectS3LeastPrivilegePolicy`.
4. Attach this policy to:
   - An **IAM Role** (preferred if hosting the backend on EC2/ECS/App Runner), OR
   - A dedicated **IAM User** (e.g. `campusconnect-api-s3-user`) if hosting the backend on Render/Railway.
5. For an IAM User, generate an **Access key** (use case: *Application running outside AWS*).

## 4. Configure Backend Environment Variables
Never commit credentials to GitHub. Set them in `server/.env` locally or in your backend host's Environment Variables dashboard:

```env
AWS_REGION=ap-south-1
AWS_S3_BUCKET=campusconnect-media-2026-<your-account-id>
AWS_ACCESS_KEY_ID=<your-access-key-id>
AWS_SECRET_ACCESS_KEY=<your-secret-access-key>
AWS_PRESIGNED_UPLOAD_TTL=300
AWS_PRESIGNED_DOWNLOAD_TTL=300
```

## 5. Optional: S3 Lifecycle Rule
To automatically clean up orphaned/aborted uploads, add a lifecycle rule:
- Scope: All objects in bucket
- Rule action: **Delete expired object delete markers or incomplete multipart uploads** after **1 day**.

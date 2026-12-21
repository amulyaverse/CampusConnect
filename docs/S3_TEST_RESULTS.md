# CampusConnect 2.0 — S3 Integration Test Results

**Updated:** 21 December 2026  
**Lab Bucket Referenced:** `reportbucket-280891505056` (`us-east-1`, temporary AWS Skill Builder lab)

---

## 1. Completed Outside This App (User-Reported Lab Progress)
| Test | Status | Notes |
| :--- | :--- | :--- |
| S3 bucket creation (`reportbucket-280891505056`, `us-east-1`) | **PASSED** (in AWS Skill Builder Lab) | Temporary learning environment |
| Console object upload (`new-report.png`) | **PASSED** (in AWS Skill Builder Lab) | Private bucket retained |

---

## 2. Automated Local Checks Executed Here
| Check | Result | Notes |
| :--- | :--- | :--- |
| Updated object-key prefixes (`campusconnect/events/posters`, `campusconnect/resources/events`, `campusconnect/announcements/attachments`) | **PASSED** | Verified in `server/config/s3.js` & `aws/iam-policy.json` |
| `node --check server/config/s3.js server/scripts/test-s3-connection.js` | **PASSED** | Clean syntax, exit 0 |
| `npm run build --prefix client` | **PASSED** | Built `dist/` in 780ms, 0 errors |
| In-process unit checks (`campusconnect/` prefixes + IAM-role default credential chain init) | **PASSED** | Verified against `AWS_REGION=us-east-1` & `AWS_S3_BUCKET=reportbucket-280891505056` without static keys |
| `npm run test:api --prefix server` & `npm run test:aws --prefix server` | **NOT EXECUTED IN SANDBOX** | Sandbox blocks loopback sockets (`connect EPERM 127.0.0.1:27019`); run locally on macOS terminal |

---

## 3. Real Application → S3 End-to-End Tests (NOT YET EXECUTED)
No real presigned upload/download through the CampusConnect app has been performed against `reportbucket-280891505056` yet. Status remains honestly **PENDING**:

- [ ] `POST /api/uploads/presigned-url` against real S3 bucket
- [ ] Direct browser `PUT` from `FileUploader.jsx` with progress bar & CORS check
- [ ] `POST /api/uploads/confirm` (`HeadObjectCommand` content-length & content-type check)
- [ ] MongoDB `FileAsset` persistence (`status: 'active'`, `objectKey` under `campusconnect/...`)
- [ ] `GET /api/uploads/:id/download` authorized presigned `GET` (campus / registered / staff-only)
- [ ] Unregistered student receives `403 Forbidden` on `registered`-only resource
- [ ] `DELETE /api/uploads/:id` removes object from S3 and unlinks metadata
- [ ] Invalid MIME (`400`) and oversized file (`413`) rejected against running server

---

## 4. Security & Blocker Summary
- **Blocker 1 (Temporary Lab Credentials):** AWS Skill Builder lab roles are temporary and generally inaccessible from external local backends. Use `server/scripts/test-s3-connection.js` on a permitted lab EC2 IAM role if you want to verify SDK operations inside the lab.
- **Blocker 2 (No Persistent Bucket Yet):** Permanent production uploads require a private bucket in your own authorized AWS account with CORS from [`aws/cors-config.json`](../aws/cors-config.json) and least-privilege IAM from [`aws/iam-policy.json`](../aws/iam-policy.json).
- **Security Hygiene Verified:** Zero credentials committed, bucket kept private (no public-read ACLs/policies), default credential provider chain supported without requiring static keys on IAM-role hosts.

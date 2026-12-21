// Standalone AWS S3 Integration Smoke Test (uses AWS SDK v3 default credential chain)
// Safe to run inside an authorized EC2 IAM role environment OR locally with authorized env credentials.
// Does NOT modify bucket policies/ACLs and cleans up the single test object it uploads.
//
// Usage:
//   AWS_REGION=us-east-1 AWS_S3_BUCKET=reportbucket-280891505056 node server/scripts/test-s3-connection.js

import dotenv from 'dotenv';
import { PutObjectCommand, HeadObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import {
  getS3Config,
  isS3Configured,
  getS3Client,
  generateObjectKey,
  createPresignedDownloadUrl
} from '../config/s3.js';

dotenv.config();

const run = async () => {
  const cfg = getS3Config();
  console.log('🧪 CampusConnect 2.0 — S3 Connection Smoke Test');
  console.log(`   Region: ${cfg.region || '(unset)'}`);
  console.log(`   Bucket: ${cfg.bucket || '(unset)'}`);
  console.log(`   Credential mode: ${cfg.accessKeyId ? 'explicit env keys' : 'AWS SDK default provider chain (IAM role / SSO / profile)'}\n`);

  if (!isS3Configured()) {
    console.error('❌ S3 is not configured. Set AWS_REGION and AWS_S3_BUCKET (and both keys if not using an IAM role).');
    process.exit(1);
  }

  const client = getS3Client();
  const testKey = generateObjectKey({
    category: 'event-resource',
    mimeType: 'text/plain',
    ownerId: 'smoketest'
  });
  const payload = `CampusConnect 2.0 S3 smoke test at ${new Date().toISOString()}\n`;

  try {
    // 1. PutObject (private + SSE-S3 AES256)
    console.log(`1️⃣ Uploading test object to s3://${cfg.bucket}/${testKey}...`);
    await client.send(
      new PutObjectCommand({
        Bucket: cfg.bucket,
        Key: testKey,
        Body: Buffer.from(payload, 'utf8'),
        ContentType: 'text/plain',
        ServerSideEncryption: 'AES256'
      })
    );
    console.log('   ✅ PutObject succeeded.');

    // 2. HeadObject verification
    console.log('2️⃣ Verifying object via HeadObject...');
    const head = await client.send(new HeadObjectCommand({ Bucket: cfg.bucket, Key: testKey }));
    console.log(`   ✅ HeadObject succeeded (ContentLength=${head.ContentLength}, ContentType=${head.ContentType}).`);

    // 3. Presigned GET verification
    console.log('3️⃣ Generating short-lived presigned GET URL and fetching...');
    const { downloadUrl, expiresIn } = await createPresignedDownloadUrl({
      objectKey: testKey,
      fileName: 'campusconnect-smoke-test.txt',
      mimeType: 'text/plain',
      download: true
    });
    const fetchRes = await fetch(downloadUrl);
    if (!fetchRes.ok) {
      throw new Error(`Presigned GET failed with HTTP ${fetchRes.status}`);
    }
    const downloadedText = await fetchRes.text();
    if (downloadedText !== payload) {
      throw new Error('Downloaded content did not match uploaded payload.');
    }
    console.log(`   ✅ Presigned GET succeeded (TTL=${expiresIn}s, content verified).`);
  } finally {
    // 4. Cleanup test object
    try {
      console.log('4️⃣ Cleaning up test object...');
      await client.send(new DeleteObjectCommand({ Bucket: cfg.bucket, Key: testKey }));
      console.log('   ✅ DeleteObject cleanup succeeded.');
    } catch (cleanupErr) {
      console.warn(`   ⚠️ Cleanup warning (delete manually if needed): ${cleanupErr.name}: ${cleanupErr.message}`);
    }
  }

  console.log('\n🎉 S3 smoke test completed successfully!');
};

run().catch((err) => {
  console.error(`\n❌ S3 smoke test failed: ${err.name || 'Error'} — ${err.message}`);
  console.error('   Tip: If running outside the AWS Skill Builder lab, your local machine cannot assume the temporary lab IAM role.');
  process.exit(1);
});

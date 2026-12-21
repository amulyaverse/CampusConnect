// Automated Verification Suite for CampusConnect 2.0 AWS S3 Upload & Noticeboard APIs

const BASE_URL = 'http://localhost:5001/api';

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(`ASSERTION FAILED: ${message}`);
  }
};

const request = async (path, options = {}) => {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
};

const runTests = async () => {
  console.log('🧪 Starting CampusConnect 2.0 AWS S3 & Noticeboard Verification Suite...\n');

  // 1. Upload config check
  console.log('1️⃣ Checking GET /api/uploads/config...');
  const cfg = await request('/uploads/config');
  assert(cfg.status === 200 && cfg.data.success, 'Config endpoint failed');
  assert(cfg.data.policies['event-poster'] && cfg.data.policies['event-resource'], 'Missing upload policies');
  console.log(`   ✅ Upload config loaded (S3 configured: ${cfg.data.configured}).`);

  // 2. Login as Admin and Student
  console.log('\n2️⃣ Authenticating Admin and Student...');
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@nsut.ac.in', password: 'Admin@123' })
  });
  assert(adminLogin.status === 200 && adminLogin.data.token, 'Admin login failed');
  const adminToken = adminLogin.data.token;

  const studentLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'student@nsut.ac.in', password: 'Student@123' })
  });
  assert(studentLogin.status === 200 && studentLogin.data.token, 'Student login failed');
  const studentToken = studentLogin.data.token;
  console.log('   ✅ Both users authenticated.');

  // 3. Unauthenticated upload rejection
  console.log('\n3️⃣ Testing unauthenticated POST /api/uploads/presigned-url (expect 401)...');
  const unauthRes = await request('/uploads/presigned-url', {
    method: 'POST',
    body: JSON.stringify({
      fileName: 'poster.png',
      mimeType: 'image/png',
      size: 1024,
      category: 'event-poster'
    })
  });
  assert(unauthRes.status === 401, `Expected 401, got ${unauthRes.status}`);
  console.log('   ✅ Unauthenticated request properly rejected (401).');

  // 4. Student role upload rejection
  console.log('\n4️⃣ Testing student role POST /api/uploads/presigned-url (expect 403)...');
  const studentUpload = await request('/uploads/presigned-url', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      fileName: 'poster.png',
      mimeType: 'image/png',
      size: 1024,
      category: 'event-poster'
    })
  });
  assert(studentUpload.status === 403, `Expected 403, got ${studentUpload.status}`);
  console.log('   ✅ Student role properly denied upload URL (403).');

  // 5. Invalid MIME type rejection
  console.log('\n5️⃣ Testing invalid MIME type (application/x-msdownload) rejection (expect 400)...');
  const badMime = await request('/uploads/presigned-url', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      fileName: 'malware.exe',
      mimeType: 'application/x-msdownload',
      size: 2048,
      category: 'event-resource'
    })
  });
  assert(badMime.status === 400, `Expected 400, got ${badMime.status}`);
  console.log('   ✅ Invalid MIME type properly rejected (400).');

  // 6. Oversized file rejection
  console.log('\n6️⃣ Testing oversized event poster (10 MB > 5 MB limit) rejection (expect 413)...');
  const tooBig = await request('/uploads/presigned-url', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      fileName: 'huge-banner.png',
      mimeType: 'image/png',
      size: 10 * 1024 * 1024,
      category: 'event-poster'
    })
  });
  assert(tooBig.status === 413, `Expected 413, got ${tooBig.status}`);
  console.log('   ✅ Oversized file properly rejected (413).');

  // 7. Invalid category rejection
  console.log('\n7️⃣ Testing invalid category rejection (expect 400)...');
  const badCat = await request('/uploads/presigned-url', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      fileName: 'notes.pdf',
      mimeType: 'application/pdf',
      size: 5000,
      category: 'arbitrary-bucket-path'
    })
  });
  assert(badCat.status === 400, `Expected 400, got ${badCat.status}`);
  console.log('   ✅ Invalid category properly rejected (400).');

  // 8. Honest 503 when S3 is unconfigured (or valid 201 if real AWS creds are configured)
  console.log('\n8️⃣ Testing valid presigned upload request behavior...');
  const validReq = await request('/uploads/presigned-url', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      fileName: 'rulebook.pdf',
      mimeType: 'application/pdf',
      size: 102400,
      category: 'event-resource',
      objectKey: 'forged/should-be-ignored.pdf'
    })
  });
  if (cfg.data.configured) {
    assert(validReq.status === 201 && validReq.data.uploadUrl, 'Expected 201 with real S3 presigned URL');
    assert(
      !validReq.data.uploadUrl.includes('forged/should-be-ignored.pdf'),
      'Server must NEVER trust client-supplied objectKey!'
    );
    console.log('   ✅ Real S3 presigned URL generated safely (forged key ignored).');
  } else {
    assert(
      validReq.status === 503 && validReq.data.code === 'S3_NOT_CONFIGURED',
      `Expected honest 503 S3_NOT_CONFIGURED, got ${validReq.status}`
    );
    console.log('   ✅ Returned honest 503 S3_NOT_CONFIGURED (no fake AWS responses).');
  }

  // 9. Missing file download returns 404
  console.log('\n9️⃣ Testing download of non-existent file ID (expect 404)...');
  const missingDl = await request('/uploads/64b000000000000000000000/download');
  assert(missingDl.status === 404, `Expected 404, got ${missingDl.status}`);
  console.log('   ✅ Missing file download returned 404.');

  // 10. Announcements GET (seeded)
  console.log('\n🔟 Testing GET /api/announcements...');
  const annList = await request('/announcements');
  assert(annList.status === 200 && annList.data.announcements.length > 0, 'Expected seeded announcements');
  console.log(`   ✅ Loaded ${annList.data.announcements.length} announcements.`);

  // 11. Student cannot create announcement (403)
  console.log('\n1️⃣1️⃣ Testing student POST /api/announcements (expect 403)...');
  const studentAnn = await request('/announcements', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({ title: 'Unauthorized', content: 'Should fail' })
  });
  assert(studentAnn.status === 403, `Expected 403, got ${studentAnn.status}`);
  console.log('   ✅ Student properly denied announcement creation (403).');

  // 12. Admin Announcement Create + Delete round-trip
  console.log('\n1️⃣2️⃣ Testing Admin Announcement Create & Delete...');
  const createdAnn = await request('/announcements', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      title: 'Test AWS Notice',
      content: 'Automated verification notice for CampusConnect 2.0.',
      category: 'Event Update',
      society: 'IEEE NSUT',
      pinned: false
    })
  });
  assert(createdAnn.status === 201 && createdAnn.data.announcement?._id, 'Announcement create failed');
  const annId = createdAnn.data.announcement._id;

  const delAnn = await request(`/announcements/${annId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` }
  });
  assert(delAnn.status === 200, 'Announcement delete failed');
  console.log('   ✅ Announcement create & delete verified.');

  console.log('\n🎉 All CampusConnect 2.0 AWS S3 & Noticeboard API tests PASSED!\n');
};

runTests().catch((err) => {
  console.error('\n❌ TEST SUITE FAILED:', err.message);
  process.exit(1);
});

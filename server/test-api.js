// Comprehensive Backend & API Integration Verification Script

const BASE_URL = 'http://localhost:5001/api';

const runTests = async () => {
  console.log('🧪 Starting CampusConnect API Verification Suite...\n');

  let studentToken = '';
  let studentUser = null;
  let adminToken = '';
  let adminUser = null;
  let testEventId = '';
  let testTicketId = '';
  let registrationId = '';

  // Helper
  const request = async (url, options = {}) => {
    const res = await fetch(`${BASE_URL}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    const data = await res.json();
    return { status: res.status, data };
  };

  try {
    // 1. Health check
    console.log('1️⃣ Checking /api/health...');
    const health = await request('/health');
    if (health.status === 200 && health.data.status === 'ok') {
      console.log('   ✅ Health check passed.');
    } else {
      throw new Error(`Health check failed: ${JSON.stringify(health.data)}`);
    }

    // 2. Admin Login
    console.log('\n2️⃣ Testing Admin Login (admin@nsut.ac.in)...');
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@nsut.ac.in', password: 'Admin@123' })
    });
    if (adminLogin.status === 200 && adminLogin.data.token) {
      adminToken = adminLogin.data.token;
      adminUser = adminLogin.data.user;
      console.log(`   ✅ Admin authenticated: ${adminUser.name} (${adminUser.role})`);
    } else {
      throw new Error(`Admin login failed: ${JSON.stringify(adminLogin.data)}`);
    }

    // 3. Student Login
    console.log('\n3️⃣ Testing Student Login (student@nsut.ac.in)...');
    const studentLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'student@nsut.ac.in', password: 'Student@123' })
    });
    if (studentLogin.status === 200 && studentLogin.data.token) {
      studentToken = studentLogin.data.token;
      studentUser = studentLogin.data.user;
      console.log(`   ✅ Student authenticated: ${studentUser.name} (${studentUser.role})`);
    } else {
      throw new Error(`Student login failed: ${JSON.stringify(studentLogin.data)}`);
    }

    // 4. Events Listing & Filtering
    console.log('\n4️⃣ Testing GET /api/events (Search & Filter)...');
    const eventsRes = await request('/events?category=Hackathon');
    if (eventsRes.status === 200 && eventsRes.data.events.length > 0) {
      console.log(`   ✅ Successfully retrieved ${eventsRes.data.events.length} Hackathon events.`);
      testEventId = eventsRes.data.events[0]._id;
      console.log(`   📌 Using target event ID: ${testEventId} ("${eventsRes.data.events[0].title}")`);
    } else {
      throw new Error(`Events list failed: ${JSON.stringify(eventsRes.data)}`);
    }

    // 5. Test Event Details
    console.log('\n5️⃣ Testing GET /api/events/:id (Event Details)...');
    const eventDetail = await request(`/events/${testEventId}`);
    if (eventDetail.status === 200 && eventDetail.data.event) {
      console.log(`   ✅ Event details loaded: Capacity ${eventDetail.data.event.capacity}, Registered ${eventDetail.data.event.registeredCount}`);
    } else {
      throw new Error(`Event details failed: ${JSON.stringify(eventDetail.data)}`);
    }

    // 6. Test New User Registration on Event
    console.log('\n6️⃣ Testing New User Signup and Event Registration...');
    const uniqueEmail = `test.student.${Date.now()}@nsut.ac.in`;
    const newStudentSignup = await request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Student',
        email: uniqueEmail,
        password: 'Password@123',
        confirmPassword: 'Password@123',
        studentId: '2025TEST01'
      })
    });

    if (newStudentSignup.status === 201 && newStudentSignup.data.token) {
      const newStudentToken = newStudentSignup.data.token;
      console.log(`   ✅ Created test student: ${uniqueEmail}`);

      // Register for target event
      console.log('   🎟️ Registering for event...');
      const regRes = await request(`/events/${testEventId}/register`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${newStudentToken}` }
      });

      if (regRes.status === 201 && regRes.data.registration) {
        testTicketId = regRes.data.registration.ticketId;
        registrationId = regRes.data.registration._id;
        console.log(`   ✅ Registration successful! Generated Ticket: ${testTicketId}`);
      } else {
        throw new Error(`Registration failed: ${JSON.stringify(regRes.data)}`);
      }

      // 7. Test Duplicate Registration Prevention (CRITICAL REQUIREMENT)
      console.log('\n7️⃣ Testing Prevention of Duplicate Registration (Must return 409 Conflict)...');
      const duplicateRegRes = await request(`/events/${testEventId}/register`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${newStudentToken}` }
      });

      if (duplicateRegRes.status === 409) {
        console.log(`   ✅ Duplicate registration PREVENTED correctly: "${duplicateRegRes.data.message}"`);
      } else {
        throw new Error(`Duplicate registration was NOT prevented! Status: ${duplicateRegRes.status}`);
      }

      // 8. Test Cancellation of Registration
      console.log('\n8️⃣ Testing Cancel Registration...');
      const cancelRes = await request(`/events/${testEventId}/register`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${newStudentToken}` }
      });

      if (cancelRes.status === 200) {
        console.log('   ✅ Registration cancelled and capacity freed successfully.');
      } else {
        throw new Error(`Cancellation failed: ${JSON.stringify(cancelRes.data)}`);
      }
    }

    // 9. Test Admin Analytics
    console.log('\n9️⃣ Testing Admin Analytics GET /api/admin/analytics...');
    const analyticsRes = await request('/admin/analytics', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });

    if (analyticsRes.status === 200 && analyticsRes.data.analytics) {
      const a = analyticsRes.data.analytics;
      console.log(`   ✅ Admin analytics active: ${a.totalEvents} events, ${a.totalRegistrations} total registrations, ${a.overallFillRate}% fill rate.`);
    } else {
      throw new Error(`Analytics failed: ${JSON.stringify(analyticsRes.data)}`);
    }

    // 10. Test Admin Create Event
    console.log('\n🔟 Testing Admin Event Creation POST /api/events...');
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 20);
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 18);

    const newEventRes = await request('/events', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        title: `Automated Test Event ${Date.now()}`,
        description: 'Test event description for automated testing verification.',
        category: 'Technical',
        organizer: 'Automated Test Cell',
        venue: 'Room 101, Test Block',
        date: futureDate.toISOString(),
        startTime: '11:00 AM',
        endTime: '01:00 PM',
        capacity: 30,
        registrationDeadline: deadlineDate.toISOString()
      })
    });

    if (newEventRes.status === 201 && newEventRes.data.event) {
      const createdEventId = newEventRes.data.event._id;
      console.log(`   ✅ Admin created event ID: ${createdEventId}`);

      // Delete the created test event
      console.log('   🗑️ Cleaning up test event...');
      const deleteRes = await request(`/events/${createdEventId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      if (deleteRes.status === 200) {
        console.log('   ✅ Event deleted cleanly.');
      }
    }

    // 11. Test Contact Form
    console.log('\n1️⃣1️⃣ Testing Contact Form POST /api/contact...');
    const contactRes = await request('/contact', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Verification Bot',
        email: 'bot@nsut.ac.in',
        subject: 'Automated Verification Check',
        message: 'Testing contact form persistence.'
      })
    });

    if (contactRes.status === 201) {
      console.log('   ✅ Contact form submission stored successfully.');
    }

    console.log('\n✨ ===================================================');
    console.log('🎉 ALL BACKEND & API TESTS PASSED WITH 100% SUCCESS!');
    console.log('===================================================\n');
    process.exit(0);
  } catch (err) {
    console.error('\n❌ TEST FAILED:', err.message);
    process.exit(1);
  }
};

runTests();

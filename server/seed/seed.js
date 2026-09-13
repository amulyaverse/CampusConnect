import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB, closeDB } from '../config/db.js';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Registration from '../models/Registration.js';
import ContactMessage from '../models/ContactMessage.js';
import { seedUsers, seedEvents } from './seedData.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting CampusConnect Database Seeder...');
    await connectDB();

    // 1. Clear existing collections
    console.log('🧹 Clearing previous collections...');
    await User.deleteMany({});
    await Event.deleteMany({});
    await Registration.deleteMany({});
    await ContactMessage.deleteMany({});
    console.log('✨ Cleaned existing data.');

    // 2. Insert Users (pre-save hook hashes password)
    console.log('👥 Seeding users with secure bcrypt hashes...');
    const createdUsers = await User.create(seedUsers);
    console.log(`✅ Created ${createdUsers.length} users.`);

    const adminUser = createdUsers.find((u) => u.role === 'admin');
    const organizerUser = createdUsers.find((u) => u.role === 'organizer');
    const studentUsers = createdUsers.filter((u) => u.role === 'student');

    // 3. Insert Events
    console.log('📅 Seeding campus events...');
    const eventsWithCreator = seedEvents.map((evt, idx) => ({
      ...evt,
      createdBy: idx % 2 === 0 ? adminUser._id : organizerUser._id
    }));

    const createdEvents = await Event.create(eventsWithCreator);
    console.log(`✅ Created ${createdEvents.length} events across 7 categories.`);

    // 4. Seed Realistic Initial Registrations
    console.log('🎟️ Seeding realistic initial student registrations...');
    const sampleRegistrations = [];

    // Register student 0 for 4 events
    // Register student 1 for 3 events
    // Register student 2 for 2 events
    // Register student 3 for 3 events
    const regPairs = [
      { user: studentUsers[0], eventIndex: 0 },
      { user: studentUsers[0], eventIndex: 1 },
      { user: studentUsers[0], eventIndex: 2 },
      { user: studentUsers[0], eventIndex: 4 },
      { user: studentUsers[1], eventIndex: 0 },
      { user: studentUsers[1], eventIndex: 2 },
      { user: studentUsers[1], eventIndex: 5 },
      { user: studentUsers[2], eventIndex: 1 },
      { user: studentUsers[2], eventIndex: 3 },
      { user: studentUsers[3], eventIndex: 0 },
      { user: studentUsers[3], eventIndex: 4 },
      { user: studentUsers[3], eventIndex: 7 }
    ];

    const eventRegCounts = {};

    for (const pair of regPairs) {
      const targetEvent = createdEvents[pair.eventIndex];
      const ticketCode = `CC-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

      sampleRegistrations.push({
        user: pair.user._id,
        event: targetEvent._id,
        ticketId: ticketCode,
        status: 'registered',
        registeredAt: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 3)),
        checkedIn: Math.random() > 0.6
      });

      eventRegCounts[targetEvent._id] = (eventRegCounts[targetEvent._id] || 0) + 1;
    }

    await Registration.create(sampleRegistrations);
    console.log(`✅ Created ${sampleRegistrations.length} registrations with unique tickets.`);

    // 5. Update Event registeredCounts to match accurately
    for (const [eventId, count] of Object.entries(eventRegCounts)) {
      await Event.findByIdAndUpdate(eventId, { registeredCount: count });
    }

    // 6. Seed Sample Contact Inquiries
    console.log('📬 Seeding sample campus contact inquiries...');
    await ContactMessage.create([
      {
        name: 'Prof. S. K. Gupta',
        email: 'skgupta@nsut.ac.in',
        subject: 'RoboWars Venue Reservation Confirmation',
        message: 'The SAC courtyard has been reserved and approved for RoboWars safety barricades on the scheduled date.'
      },
      {
        name: 'Rohan Joshi',
        email: 'rohan.j@gmail.com',
        subject: 'HackNSUT Inter-College Eligibility Inquiry',
        message: 'Can 1st year students from other Delhi universities participate in the hardware track?'
      }
    ]);
    console.log('✅ Created sample contact messages.');

    console.log('\n======================================================');
    console.log('🎉 CAMPUSCONNECT SEEDING COMPLETE!');
    console.log('======================================================');
    console.log('🔑 DEMO CREDENTIALS:');
    console.log('   👨‍💼 Admin:      admin@nsut.ac.in      / Admin@123');
    console.log('   🏛️ Organizer:  organizer@nsut.ac.in  / Organizer@123');
    console.log('   🎓 Student 1:   student@nsut.ac.in    / Student@123');
    console.log('   🎓 Student 2:   riya.malhotra@nsut.ac.in / Student@123');
    console.log('======================================================\n');

    await closeDB();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

seedDatabase();

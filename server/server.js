import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import registrationRoutes from './routes/registrationRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';

import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import Announcement from './models/Announcement.js';
import { seedUsers, seedEvents } from './seed/seedData.js';

dotenv.config();

const app = express();

// Database Connection & Auto-Seed Check
connectDB().then(async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('⚡ Initializing database with campus seed dataset...');
      const createdUsers = await User.create(seedUsers);
      const admin = createdUsers.find((u) => u.role === 'admin');
      const organizer = createdUsers.find((u) => u.role === 'organizer');
      const students = createdUsers.filter((u) => u.role === 'student');

      const eventsWithCreator = seedEvents.map((evt, idx) => ({
        ...evt,
        createdBy: idx % 2 === 0 ? admin._id : organizer._id
      }));

      const createdEvents = await Event.create(eventsWithCreator);

      // Seed initial registrations
      const regPairs = [
        { user: students[0], eventIndex: 0 },
        { user: students[0], eventIndex: 1 },
        { user: students[0], eventIndex: 2 },
        { user: students[0], eventIndex: 4 },
        { user: students[1], eventIndex: 0 },
        { user: students[1], eventIndex: 2 },
        { user: students[1], eventIndex: 5 },
        { user: students[2], eventIndex: 1 },
        { user: students[3], eventIndex: 0 },
        { user: students[3], eventIndex: 4 }
      ];

      const eventRegCounts = {};
      const sampleRegistrations = [];

      for (const pair of regPairs) {
        const targetEvent = createdEvents[pair.eventIndex];
        const ticketCode = `CC-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        sampleRegistrations.push({
          user: pair.user._id,
          event: targetEvent._id,
          ticketId: ticketCode,
          status: 'registered',
          registeredAt: new Date(Date.now() - Math.floor(Math.random() * 86400000 * 3)),
          checkedIn: Math.random() > 0.5
        });

        eventRegCounts[targetEvent._id] = (eventRegCounts[targetEvent._id] || 0) + 1;
      }

      await Registration.create(sampleRegistrations);
      for (const [eventId, count] of Object.entries(eventRegCounts)) {
        await Event.findByIdAndUpdate(eventId, { registeredCount: count });
      }

      console.log('✅ Auto-seed initialized successfully! Ready for use.');
    }

    // Seed sample campus announcements if none exist (safe for existing DBs)
    const announcementCount = await Announcement.countDocuments();
    if (announcementCount === 0) {
      const admin = await User.findOne({ role: 'admin' });
      const organizer = await User.findOne({ role: 'organizer' });
      if (admin) {
        await Announcement.create([
          {
            title: 'Welcome to CampusConnect 2.0 — Cloud-Powered Noticeboard',
            content:
              'Event posters, rulebooks, and PDF resources are now served securely through Amazon S3 with short-lived presigned URLs. Registered students can access private event materials directly from each event page.',
            category: 'General',
            society: 'Campus Administration',
            pinned: true,
            status: 'published',
            publishedAt: new Date(),
            author: admin._id
          },
          {
            title: 'Hackathon Team Formation & Problem Statement Briefing',
            content:
              'Registered participants are invited to join the pre-hackathon orientation session at the Main Auditorium. Make sure your team ID and QR entry pass are ready before check-in.',
            category: 'Event Update',
            society: 'TechSoc & IEEE NSUT',
            pinned: false,
            status: 'published',
            publishedAt: new Date(Date.now() - 86400000),
            author: organizer ? organizer._id : admin._id
          },
          {
            title: 'Registration Deadline Reminder: Upcoming Workshops',
            content:
              'Several technical workshops are nearing full capacity. Please review your schedule on the Student Dashboard and release your seat if you can no longer attend so another student can join.',
            category: 'Deadline',
            society: 'Student Affairs Office',
            pinned: false,
            status: 'published',
            publishedAt: new Date(Date.now() - 86400000 * 2),
            author: admin._id
          }
        ]);
        console.log('📢 Seeded initial campus announcements.');
      }
    }
  } catch (err) {
    console.error('Error during auto-seed check:', err.message);
  }
});

// Middleware
const envOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:4173',
  ...envOrigins
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, postman, server-to-server)
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        process.env.NODE_ENV !== 'production' ||
        origin.endsWith('.vercel.app') ||
        origin.endsWith('.onrender.com') ||
        origin.endsWith('.amplifyapp.com')
      ) {
        callback(null, true);
      } else {
        callback(new Error(`Blocked by CORS policy for origin: ${origin}`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'CampusConnect API is running smoothly',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/admin', analyticsRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/announcements', announcementRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
  console.log(`
🎓 ========================================================
   🚀 CampusConnect Backend Server Running!
   🌐 Port: http://localhost:${PORT}
   🩺 Health: http://localhost:${PORT}/api/health
   🛠️  Environment: ${process.env.NODE_ENV || 'development'}
========================================================
  `);
});

// Graceful shutdown handling
process.on('unhandledRejection', (err) => {
  console.error(`💥 Unhandled Rejection: ${err.message}`);
});

export default app;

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

import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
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
  } catch (err) {
    console.error('Error during auto-seed check:', err.message);
  }
});

// Middleware
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:4173',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, postman, server-to-server)
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        process.env.NODE_ENV !== 'production' ||
        origin.endsWith('.vercel.app') ||
        origin.endsWith('.onrender.com')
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

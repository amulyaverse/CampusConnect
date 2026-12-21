import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer = null;

export const connectDB = async () => {
  try {
    let uri = process.env.MONGODB_URI;

    if (uri && uri.trim() !== '') {
      console.log(`📡 Attempting to connect to external MongoDB at: ${uri.replace(/\/\/.*@/, '//***:***@')}`);
      try {
        const conn = await mongoose.connect(uri, {
          serverSelectionTimeoutMS: 10000
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return conn;
      } catch (externalErr) {
        if (process.env.NODE_ENV === 'production') {
          console.error(`❌ Production MongoDB Atlas connection failed: ${externalErr.message}`);
          process.exit(1);
        }
        console.warn(`⚠️ Could not connect to external MongoDB: ${externalErr.message}`);
        console.log('🔄 Falling back to embedded MongoMemoryServer for reliable development & testing...');
      }
    } else if (process.env.NODE_ENV === 'production') {
      console.error('❌ MONGODB_URI must be set in production.');
      process.exit(1);
    }

    // Use MongoMemoryServer fallback for smooth zero-configuration local development
    console.log('🚀 Initializing Embedded MongoDB Server...');
    mongoMemoryServer = await MongoMemoryServer.create();
    const memoryUri = mongoMemoryServer.getUri();
    const conn = await mongoose.connect(memoryUri);
    console.log(`✅ Embedded MongoDB Server Connected: ${memoryUri}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export const closeDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
  } catch (err) {
    console.error('Error closing DB:', err);
  }
};

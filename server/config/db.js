import mongoose from 'mongoose';

let listenersAttached = false;

/**
 * Connect to MongoDB Atlas instance using Mongoose
 * Configures production connection pooling and connection event monitoring.
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    const errorMsg = 'MONGODB_URI is not defined in environment variables';
    console.error(`[DB ERROR] ${errorMsg}`);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw new Error(errorMsg);
  }

  if (!listenersAttached) {
    listenersAttached = true;
    mongoose.connection.on('disconnected', () => {
      if (process.env.NODE_ENV !== 'test') {
        console.warn('[DB WARN] MongoDB connection lost.');
      }
    });
    mongoose.connection.on('reconnected', () => {
      if (process.env.NODE_ENV !== 'test') {
        console.log('[DB INFO] MongoDB connection re-established.');
      }
    });
    mongoose.connection.on('error', (err) => {
      console.error(`[DB ERROR] MongoDB error: ${err.message}`);
    });
  }

  try {
    const conn = await mongoose.connect(uri, {
      maxPoolSize: 10,
      minPoolSize: 2,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000
    });
    console.log(`MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
    return conn;
  } catch (error) {
    console.error(`[DB ERROR] Connection failed: ${error.message}`);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw error;
  }
};

export default connectDB;

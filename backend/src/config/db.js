import mongoose from 'mongoose';

let isMongoConnected = false;

export async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/arpitha-store';
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 1200 });
    isMongoConnected = true;
    console.log('MongoDB connected:', mongoose.connection.host);
  } catch (err) {
    isMongoConnected = false;
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MongoDB connection failed in production', { cause: err });
    }
    console.warn(
      'MongoDB unavailable locally; running with in-memory fallback store:',
      err.message
    );
  }
  return isMongoConnected;
}

export function getDbStatus() {
  return isMongoConnected && mongoose.connection.readyState === 1;
}

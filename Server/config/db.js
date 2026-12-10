import dns from 'dns';
import mongoose from 'mongoose';

let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  // Workaround for local Windows/ISP DNS resolvers refusing SRV lookups
  if (!process.env.VERCEL && uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(uri, {
        family: 4,
        serverSelectionTimeoutMS: 20000,
      })
      .then((m) => {
        console.log(`MongoDB Connected: ${m.connection.host} (DB: ${m.connection.name})`);
        return m.connection;
      })
      .catch((error) => {
        cachedPromise = null;
        console.error(`MongoDB Connection Error: ${error.message}`);
        throw error;
      });
  }

  return cachedPromise;
};

export default connectDB;

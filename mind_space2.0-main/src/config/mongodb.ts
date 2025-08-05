import mongoose from 'mongoose';

// MongoDB connection string - using MongoDB Atlas
const MONGODB_URI = import.meta.env.VITE_MONGODB_URI || 'mongodb+srv://ismailhasan:G2g97pFQswpG3a0Q@cluster0.8esebhi.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// MongoDB connection options
const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  bufferCommands: false,
  bufferMaxEntries: 0,
};

// Connect to MongoDB
export const connectDB = async (): Promise<void> => {
  try {
    // In browser environment, we don't actually connect to MongoDB directly
    // This would be handled by the backend API
    console.log('MongoDB connection would be handled by the backend API');
    return;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.error('Failed to connect to MongoDB');
  }
};

// Disconnect from MongoDB
export const disconnectDB = async (): Promise<void> => {
  try {
    // In browser environment, we don't actually connect to MongoDB directly
    console.log('MongoDB disconnection would be handled by the backend API');
    return;
  } catch (error) {
    console.error('MongoDB disconnection error:', error);
  }
};

// Get the database instance
export const getDB = () => {
  // In browser environment, we don't have direct access to the database
  console.log('Database access would be handled by the backend API');
  return null;
};

export default mongoose;
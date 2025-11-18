const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  if (isConnected) {
    console.log('✓ MongoDB already connected');
    return;
  }

  // Try Atlas first
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ecommerce', {
      serverSelectionTimeoutMS: 2000,
      socketTimeoutMS: 45000,
      bufferCommands: true,
    });
    isConnected = true;
    console.log(`✓ MongoDB Connected`);
    return;
  } catch (atlasError) {
    console.error("⚠ MongoDB Atlas Error:", atlasError.message);
  }

  // Try local
  try {
    console.log("💡 Trying local MongoDB...");
    await mongoose.connect('mongodb://localhost:27017/ecommerce', {
      serverSelectionTimeoutMS: 2000,
      socketTimeoutMS: 45000,
      bufferCommands: true,
    });
    isConnected = true;
    console.log(`✓ MongoDB Connected locally`);
  } catch (localError) {
    console.error("⚠ Local MongoDB Error:", localError.message);
    mongoose.set('bufferCommands', false);
  }

  if (!isConnected) {
    mongoose.set('bufferCommands', false);
    console.log("\n📝 Running in offline mode - MongoDB unavailable");
    console.log("   - Product endpoints will use mock data\n");
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log("✓ MongoDB Disconnected");
  } catch (error) {
    console.error("Error disconnecting:", error.message);
  }
};

const getConnectionStatus = () => isConnected || mongoose.connection.readyState === 1;

module.exports = { connectDB, disconnectDB, getConnectionStatus };

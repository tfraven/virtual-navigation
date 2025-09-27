const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log('🔍 Database connection attempt:', {
      hasMongoUri: !!process.env.MONGODB_URI,
      nodeEnv: process.env.NODE_ENV,
      vercel: !!process.env.VERCEL,
      timestamp: new Date().toISOString()
    });
    
    if (!process.env.MONGODB_URI) {
      console.log('⚠️  MongoDB URI not provided - running in test mode without database');
      console.log('📝 Available environment variables:', Object.keys(process.env).filter(key => key.includes('MONGO') || key.includes('DB')));
      return;
    }
    
    console.log('🔗 Connecting to MongoDB with URI:', process.env.MONGODB_URI.replace(/\/\/.*@/, '//***:***@')); // Hide credentials in logs
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 30000, // 30 seconds timeout (reduced for serverless)
      connectTimeoutMS: 30000, // 30 seconds timeout (reduced for serverless)
      maxPoolSize: 5, // Reduced for serverless (Vercel has memory limits)
      minPoolSize: 1, // Minimum connections
      maxIdleTimeMS: 30000, // Close connections after 30 seconds of inactivity
      serverApi: {
        version: '1',
        strict: false,
        deprecationErrors: true,
      },
      // Additional options for serverless
      bufferCommands: false, // Disable mongoose buffering
      bufferMaxEntries: 0, // Disable mongoose buffering
    });
    
    console.log(`✅ MongoDB Connected successfully!`);
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`🗄️  Database: ${conn.connection.name}`);
    console.log(`🔌 Ready State: ${conn.connection.readyState}`);
    
    // Test the connection with a simple query
    const testResult = await mongoose.connection.db.admin().ping();
    console.log('🏓 Database ping result:', testResult);
    
  } catch (error) {
    console.error('❌ Database connection error details:', {
      message: error.message,
      name: error.name,
      code: error.code,
      errno: error.errno,
      syscall: error.syscall,
      hostname: error.hostname,
      port: error.port,
      stack: error.stack,
      timestamp: new Date().toISOString()
    });
    
    // Check if it's a network error
    if (error.name === 'MongoNetworkError') {
      console.error('🌐 Network error - check your internet connection and MongoDB server status');
    } else if (error.name === 'MongoServerSelectionError') {
      console.error('🔍 Server selection error - MongoDB server might be down or unreachable');
    } else if (error.name === 'MongoParseError') {
      console.error('📝 Parse error - check your MongoDB URI format');
    } else if (error.name === 'MongoAuthenticationError') {
      console.error('🔐 Authentication error - check your MongoDB credentials');
    }
    
    console.log('🔄 Continuing without database for testing purposes...');
    throw error; // Re-throw to be caught by app.js
  }
};

module.exports = connectDB;



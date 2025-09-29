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

    // If already connected, return
    if (mongoose.connection.readyState === 1) {
      console.log('✅ Already connected to database');
      return;
    }
    
    console.log('🔗 Connecting to MongoDB with URI:', process.env.MONGODB_URI.replace(/\/\/.*@/, '//***:***@')); // Hide credentials in logs
    
const conn = await mongoose.connect(process.env.MONGODB_URI, {
  // Fast connection settings for serverless
  serverSelectionTimeoutMS: 10000, // Reduced to 10 seconds for faster failure detection
  connectTimeoutMS: 10000, // Reduced to 10 seconds for faster connections
  socketTimeoutMS: 30000, // Socket timeout
  
  // Optimized connection pooling for serverless
  maxPoolSize: 1, // Single connection for serverless
  minPoolSize: 0, // No minimum connections
  maxIdleTimeMS: 10000, // Reduced idle time for faster reconnection
  
  // Aggressive keep-alive settings
  heartbeatFrequencyMS: 5000, // Send heartbeat every 5 seconds
  serverSelectionRetryDelayMS: 1000, // Retry every 1 second
  
  // MongoDB Server API configuration
  serverApi: {
    version: '1',
    strict: false,
    deprecationErrors: true,
  },
  
  // Serverless optimizations
  bufferCommands: true, // Enable buffering for serverless reliability
  bufferMaxEntries: 0, // Disable command buffering to avoid memory issues
  retryWrites: true,
  w: 'majority',
  
  // Compression and performance
  compressors: ['zlib'],
  zlibCompressionLevel: 6,
  
  // Additional optimizations
  directConnection: false, // Allow connection through replica set
  readPreference: 'primary', // Always read from primary for consistency
  maxStalenessSeconds: 90, // Accept reads up to 90 seconds old
});
    
    console.log(`✅ MongoDB Connected successfully!`);
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`🗄️  Database: ${conn.connection.name}`);
    console.log(`🔌 Ready State: ${conn.connection.readyState}`);
    
    // Set up connection event handlers
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });
    
    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error);
    });

    // Aggressive keep-alive for serverless environment
    if (process.env.VERCEL) {
      console.log('🔄 Setting up aggressive serverless connection keep-alive...');
      
      // Ping the database every 15 seconds to keep connection alive
      const keepAliveInterval = setInterval(async () => {
        try {
          if (mongoose.connection.readyState === 1) {
            // Use a simple collection count instead of admin ping for faster execution
            await mongoose.connection.db.collection('users').countDocuments({}, { limit: 1 });
            console.log('💓 Database keep-alive ping successful');
          } else {
            console.log('⚠️ Database not connected, attempting reconnection...');
            // Try to reconnect if connection is lost
            try {
              await connectDB();
            } catch (reconnectError) {
              console.error('❌ Reconnection failed:', reconnectError.message);
            }
          }
        } catch (error) {
          console.error('❌ Keep-alive ping failed:', error.message);
          // Try to reconnect on ping failure
          try {
            if (mongoose.connection.readyState !== 1) {
              await connectDB();
            }
          } catch (reconnectError) {
            console.error('❌ Reconnection attempt failed:', reconnectError.message);
          }
        }
      }, 15000); // 15 seconds (more aggressive keep-alive)

      // Clean up interval on process exit
      process.on('SIGINT', () => {
        clearInterval(keepAliveInterval);
      });
      
      process.on('SIGTERM', () => {
        clearInterval(keepAliveInterval);
      });
    }
    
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



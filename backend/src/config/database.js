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
  // Basic connection settings - optimized for Vercel
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  
  // Connection pooling - optimized for serverless
  maxPoolSize: 1,
  minPoolSize: 0,
  maxIdleTimeMS: 30000, // Keep connections alive longer
  
  // Keep-alive - more aggressive
  heartbeatFrequencyMS: 2000, // Ping every 2 seconds
  
  // Serverless optimizations
  bufferCommands: true,
  bufferMaxEntries: 0, // Disable mongoose buffering
  retryWrites: true,
  w: 'majority',
  
  // Additional optimizations for cloud databases
  compressors: ['zlib'],
  zlibCompressionLevel: 6,
  
  // Connection management
  directConnection: false,
  retryReads: true,
  readPreference: 'primary'
});
    
    console.log(`✅ MongoDB Connected successfully!`);
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`🗄️  Database: ${conn.connection.name}`);
    console.log(`🔌 Ready State: ${conn.connection.readyState}`);
    
    // Set up connection event handlers with retry logic
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected - attempting reconnection...');
      // Auto-reconnect after 2 seconds
      setTimeout(async () => {
        try {
          await connectDB();
        } catch (error) {
          console.error('❌ Auto-reconnection failed:', error.message);
        }
      }, 2000);
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected successfully');
    });
    
    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error);
      // Attempt reconnection on error
      setTimeout(async () => {
        try {
          if (mongoose.connection.readyState !== 1) {
            await connectDB();
          }
        } catch (reconnectError) {
          console.error('❌ Error reconnection failed:', reconnectError.message);
        }
      }, 3000);
    });

    // Aggressive keep-alive for serverless environment
    if (process.env.VERCEL) {
      console.log('🔄 Setting up aggressive serverless connection keep-alive...');
      
      // Ping the database every 5 seconds to keep connection alive (ULTRA aggressive for instant response)
      const keepAliveInterval = setInterval(async () => {
        try {
          if (mongoose.connection.readyState === 1) {
            // Perform a lightweight ping to keep connection active
            await mongoose.connection.db.admin().ping();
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
      }, 5000); // 5 seconds (ULTRA aggressive keep-alive for instant response)

      // Clean up interval on process exit
      process.on('SIGINT', () => {
        clearInterval(keepAliveInterval);
      });
      
      process.on('SIGTERM', () => {
        clearInterval(keepAliveInterval);
      });
    }
    
    // Test the connection with a simple query
    try {
      const testResult = await mongoose.connection.db.admin().ping();
      console.log('🏓 Database ping result:', testResult);
    } catch (pingError) {
      console.log('⚠️ Database ping test failed, but connection is established:', pingError.message);
    }
    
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

// Connection warmup function for serverless environments
const warmupConnection = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      // Perform a simple query to warm up the connection
      await mongoose.connection.db.admin().ping();
      console.log('🔥 Database connection warmed up successfully');
      return true;
    } else {
      console.log('⚠️ Database not connected, attempting connection...');
      await connectDB();
      return true;
    }
  } catch (error) {
    console.error('❌ Connection warmup failed:', error.message);
    return false;
  }
};

// Export both functions
module.exports = { connectDB, warmupConnection };



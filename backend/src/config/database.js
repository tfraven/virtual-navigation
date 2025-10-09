const mongoose = require('mongoose');

// Cache the database connection in serverless environment
let cachedConnection = null;

const connectDB = async () => {
  try {
    // In serverless, reuse existing connection if available
    if (cachedConnection && mongoose.connection.readyState === 1) {
      console.log('✅ Reusing cached database connection');
      return cachedConnection;
    }

    console.log('🔍 Database connection attempt:', {
      hasMongoUri: !!process.env.MONGODB_URI,
      nodeEnv: process.env.NODE_ENV,
      vercel: !!process.env.VERCEL,
      timestamp: new Date().toISOString()
    });
    
    if (!process.env.MONGODB_URI) {
      console.log('⚠️  MongoDB URI not provided - running in test mode without database');
      return null;
    }

    // If already connected, return existing connection
    if (mongoose.connection.readyState === 1) {
      console.log('✅ Already connected to database');
      cachedConnection = mongoose.connection;
      return cachedConnection;
    }
    
    console.log('🔗 Connecting to MongoDB...');
    
    // Professional production-ready connection options
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      // Timeout settings - balanced for production
      serverSelectionTimeoutMS: 30000, // 30 seconds for initial connection
      connectTimeoutMS: 30000, // 30 seconds to establish connection
      socketTimeoutMS: 75000, // 75 seconds for socket operations
      
      // Connection pooling - optimized for serverless
      maxPoolSize: 10, // Allow multiple connections
      minPoolSize: 1, // Keep at least 1 connection alive
      maxIdleTimeMS: 60000, // Close idle connections after 60 seconds
      
      // Keep-alive settings
      heartbeatFrequencyMS: 10000, // Check server every 10 seconds
      
      // Reliability options
      bufferCommands: false, // Fail fast if not connected
      retryWrites: true,
      retryReads: true,
      w: 'majority',
      
      // Performance optimizations
      compressors: ['zlib'],
      zlibCompressionLevel: 6,
      readPreference: 'primaryPreferred' // Fallback to secondary if primary is slow
    });
    
    console.log(`✅ MongoDB Connected successfully!`);
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`🗄️  Database: ${conn.connection.name}`);
    console.log(`🔌 Ready State: ${conn.connection.readyState}`);
    
    // Cache the connection for serverless reuse
    cachedConnection = conn.connection;
    
    // Set up connection event handlers
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️  MongoDB disconnected');
      cachedConnection = null;
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected successfully');
    });
    
    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error.message);
      cachedConnection = null;
    });
    
    // Simple keep-alive for Vercel (not too aggressive)
    if (process.env.VERCEL) {
      console.log('🔄 Setting up serverless connection keep-alive...');
      
      // Ping every 30 seconds - balanced approach
      const keepAliveInterval = setInterval(async () => {
        try {
          if (mongoose.connection.readyState === 1) {
            await mongoose.connection.db.admin().ping();
            console.log('💓 Keep-alive ping successful');
          }
        } catch (error) {
          console.error('❌ Keep-alive ping failed:', error.message);
        }
      }, 30000); // 30 seconds - not too aggressive
      
      // Clean up on process exit
      process.on('SIGTERM', () => {
        clearInterval(keepAliveInterval);
        mongoose.connection.close();
      });
    }
    
    return cachedConnection;
    
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    cachedConnection = null;
    
    // Provide helpful error messages
    if (error.name === 'MongoServerSelectionError') {
      console.error('🔍 Cannot connect to MongoDB - server unreachable or timed out');
    } else if (error.name === 'MongoParseError') {
      console.error('📝 Invalid MongoDB URI format');
    } else if (error.name === 'MongoAuthenticationError') {
      console.error('🔐 MongoDB authentication failed - check credentials');
    }
    
    throw error;
  }
};

// Simple warmup function
const warmupConnection = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.admin().ping();
      console.log('🔥 Connection warmed up');
      return true;
    } else {
      await connectDB();
      return true;
    }
  } catch (error) {
    console.error('❌ Warmup failed:', error.message);
    return false;
  }
};

module.exports = { connectDB, warmupConnection };

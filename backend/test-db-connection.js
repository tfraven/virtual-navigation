require('dotenv').config();
const mongoose = require('mongoose');

const testConnection = async () => {
  console.log('🔍 Testing MongoDB connection...');
  console.log('📝 Environment variables:');
  console.log('- MONGODB_URI:', process.env.MONGODB_URI ? 'Set' : 'Not set');
  console.log('- NODE_ENV:', process.env.NODE_ENV || 'Not set');
  
  if (!process.env.MONGODB_URI) {
    console.log('❌ MONGODB_URI not found in environment variables');
    console.log('💡 Please set MONGODB_URI in your .env file');
    process.exit(1);
  }
  
  try {
    console.log('🔗 Connecting to MongoDB...');
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    });
    
    console.log('✅ MongoDB Connected successfully!');
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`🗄️  Database: ${conn.connection.name}`);
    console.log(`🔌 Ready State: ${conn.connection.readyState}`);
    
    // Test a simple query
    const testResult = await mongoose.connection.db.admin().ping();
    console.log('🏓 Database ping result:', testResult);
    
    // Test User model
    const User = require('./src/models/User');
    const userCount = await User.countDocuments();
    console.log(`👥 Total users in database: ${userCount}`);
    
    console.log('🎉 Database connection test completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    
    if (error.name === 'MongoNetworkError') {
      console.error('🌐 Network error - check your internet connection and MongoDB server status');
    } else if (error.name === 'MongoServerSelectionError') {
      console.error('🔍 Server selection error - MongoDB server might be down or unreachable');
    } else if (error.name === 'MongoParseError') {
      console.error('📝 Parse error - check your MongoDB URI format');
    } else if (error.name === 'MongoAuthenticationError') {
      console.error('🔐 Authentication error - check your MongoDB credentials');
    }
    
    process.exit(1);
  }
};

testConnection();


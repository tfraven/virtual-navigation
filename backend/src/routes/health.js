const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// Health check endpoint with database ping
router.get('/health', async (req, res) => {
  try {
    const startTime = Date.now();
    
    // Check database connection
    let dbStatus = 'disconnected';
    let dbPingTime = 0;
    
    if (mongoose.connection.readyState === 1) {
      try {
        const pingStart = Date.now();
        await mongoose.connection.db.admin().ping();
        dbPingTime = Date.now() - pingStart;
        dbStatus = 'connected';
      } catch (pingError) {
        dbStatus = 'ping_failed';
        console.error('Database ping failed:', pingError.message);
      }
    }
    
    const responseTime = Date.now() - startTime;
    
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      vercel: !!process.env.VERCEL,
      database: {
        status: dbStatus,
        readyState: mongoose.connection.readyState,
        pingTime: dbPingTime,
        host: mongoose.connection.host || 'not_connected',
        name: mongoose.connection.name || 'not_connected'
      },
      performance: {
        responseTime: responseTime,
        memoryUsage: process.memoryUsage()
      }
    });
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error.message,
      database: {
        status: 'error',
        readyState: mongoose.connection.readyState
      }
    });
  }
});

// Simple ping endpoint for external monitoring
router.get('/ping', async (req, res) => {
  try {
    // Quick database ping to keep connection alive
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.admin().ping();
    }
    
    res.status(200).json({
      status: 'pong',
      timestamp: new Date().toISOString(),
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
    });
  } catch (error) {
    res.status(200).json({
      status: 'pong',
      timestamp: new Date().toISOString(),
      database: 'error',
      error: error.message
    });
  }
});

// ULTRA-AGGRESSIVE wakeup endpoint - forces database to wake up
router.get('/wakeup', async (req, res) => {
  try {
    console.log('🚀 ULTRA-AGGRESSIVE database wakeup requested!');
    
    // Force database connection and ping
    if (mongoose.connection.readyState !== 1) {
      console.log('💤 Database is sleeping - forcing wakeup!');
      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 3000,
        connectTimeoutMS: 3000,
        socketTimeoutMS: 10000,
        maxPoolSize: 1,
        minPoolSize: 0,
        maxIdleTimeMS: 30000,
        heartbeatFrequencyMS: 2000,
        bufferCommands: true,
        bufferMaxEntries: 0,
        retryWrites: true,
        w: 'majority'
      });
    }
    
    // Perform multiple pings to ensure database is fully awake
    await mongoose.connection.db.admin().ping();
    await mongoose.connection.db.admin().ping();
    await mongoose.connection.db.admin().ping();
    
    console.log('✅ Database fully woken up with triple ping!');
    
    res.status(200).json({
      status: 'awake',
      timestamp: new Date().toISOString(),
      database: 'fully_awake',
      readyState: mongoose.connection.readyState,
      host: mongoose.connection.host,
      name: mongoose.connection.name
    });
  } catch (error) {
    console.error('❌ Ultra-aggressive wakeup failed:', error.message);
    res.status(200).json({
      status: 'wakeup_failed',
      timestamp: new Date().toISOString(),
      database: 'error',
      error: error.message
    });
  }
});

module.exports = router;

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const mongoose = require('mongoose');

const { connectDB, warmupConnection } = require('./config/database');
const config = require('./config/config');

// Import routes (mirrored inside backend/src)
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const locationRoutes = require('./routes/locations');
const departmentRoutes = require('./routes/departments');
const uploadRoutes = require('./routes/uploads');
const contactRoutes = require('./routes/contact');
const healthRoutes = require('./routes/health');

// Create Express app
const app = express();

// Trust proxy for Vercel deployment (fixes rate limiting X-Forwarded-For header error)
app.set('trust proxy', 1);

// Database connection state tracking
let dbConnectionReady = false;

// Connect to database with retry logic for serverless
const initializeDatabase = async () => {
  console.log('🚀 Starting database connection...');
  
  try {
    await connectDB();
    console.log('✅ Database connection process completed');
    dbConnectionReady = true;
    
    // Warm up the connection for better performance
    if (process.env.VERCEL) {
      console.log('🔥 Warming up database connection for Vercel...');
      await warmupConnection();
    }
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    dbConnectionReady = false;
    
    // In serverless, we'll try to connect on each request if needed
    if (process.env.VERCEL) {
      console.log('🔄 Serverless mode: Will retry connection on each request');
    }
  }
};

// Initialize database connection
initializeDatabase();

// ULTRA-AGGRESSIVE database wakeup middleware - wakes database on EVERY request
const wakeupDatabase = async (req, res, next) => {
  try {
    // Always ping the database on every request to keep it awake
    if (mongoose.connection.readyState === 1) {
      // Database is connected, do a quick ping to keep it active
      await mongoose.connection.db.admin().ping();
      console.log('💓 Database pinged on request - staying awake!');
    } else {
      // Database is not connected, connect immediately
      console.log('🚀 Database sleeping - waking up immediately!');
      await connectDB();
      await warmupConnection();
      console.log('✅ Database woken up successfully!');
    }
  } catch (error) {
    console.error('❌ Database wakeup failed:', error.message);
    // Try to reconnect
    try {
      await connectDB();
      console.log('✅ Database reconnected after wakeup failure');
    } catch (reconnectError) {
      console.error('❌ Database reconnection failed:', reconnectError.message);
    }
  }
  
  next();
};

// Optimized database connection middleware with fast retry logic for serverless
const checkDatabaseConnection = async (req, res, next) => {
  // If already connected, proceed immediately
  if (mongoose.connection.readyState === 1) {
    return next();
  }
  
  // In serverless environment, try to reconnect with fast retry logic
  if (process.env.VERCEL && (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 2)) {
    console.log(`🔄 Serverless: Fast reconnection attempt... State: ${mongoose.connection.readyState}`);
    
    const maxAttempts = 10; // Reduced for faster failure detection
    let attempts = 0;
    
    try {
      // Fast cleanup of bad connections
      if (mongoose.connection.readyState === 2) {
        console.log('🔌 Fast closing existing connection...');
        mongoose.connection.close().catch(() => {}); // Non-blocking close
        await new Promise(resolve => setTimeout(resolve, 100)); // Shorter wait
      }
      
      // Fast reconnection attempt
      await connectDB();
      
      // Quick connection verification
      while (mongoose.connection.readyState !== 1 && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 100)); // Faster polling
        attempts++;
        if (attempts % 5 === 0) { // Log every 5 attempts
          console.log(`⏳ Fast reconnection attempt ${attempts}/${maxAttempts}, State: ${mongoose.connection.readyState}`);
        }
      }
      
      if (mongoose.connection.readyState === 1) {
        console.log('✅ Database reconnected successfully (fast path)');
        return next();
      } else {
        console.log(`❌ Fast reconnection failed after ${maxAttempts} attempts. State: ${mongoose.connection.readyState}`);
        
        // Emergency fallback: Force fresh connection
        try {
          console.log('🔄 Emergency fresh connection...');
          await mongoose.disconnect();
          await new Promise(resolve => setTimeout(resolve, 200));
          await connectDB();
          
          // Quick verification
          let freshAttempts = 0;
          while (mongoose.connection.readyState !== 1 && freshAttempts < 5) {
            await new Promise(resolve => setTimeout(resolve, 100));
            freshAttempts++;
          }
          
          if (mongoose.connection.readyState === 1) {
            console.log('✅ Emergency database connection established');
            return next();
          }
        } catch (freshError) {
          console.error('❌ Emergency connection failed:', freshError.message);
        }
      }
    } catch (error) {
      console.error('❌ Fast database reconnection failed:', error.message);
    }
  }
  
  console.log(`❌ Database not ready. State: ${mongoose.connection.readyState}`);
  return res.status(503).json({
    success: false,
    message: 'Database connection not available. Please try again later.',
    statusCode: 503,
    databaseState: mongoose.connection.readyState
  });
};

// Security middleware with custom CSP
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "default-src": ["'self'"],
      "img-src": ["'self'", "data:", "https:", "https://images.pexels.com", "https://res.cloudinary.com"],
      "media-src": ["'self'", "data:", "https:", "https://res.cloudinary.com"],
      "script-src": ["'self'", "'unsafe-inline'"],
      "style-src": ["'self'", "'unsafe-inline'"]
    },
  },
}));

// CORS configuration - Dynamic for Vercel deployments
app.use(cors({
  origin: function (origin, callback) {
    // Allow non-browser requests (like Postman, curl, etc.)
    if (!origin) return callback(null, true);

    // Allow all in development
    if (config.nodeEnv === 'development') {
      return callback(null, true);
    }

    // Compute allowed origins - handle both single URL and comma-separated URLs
    const frontendUrls = config.frontendUrl ? config.frontendUrl.split(',').map(url => url.trim()) : [];
    const allowedOrigins = [
      ...frontendUrls,
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
      'http://localhost:5000'
    ];

    // Include Vercel deployment URL if available
    if (process.env.VERCEL_URL) {
      const vercelHttps = `https://${process.env.VERCEL_URL}`;
      const vercelHttp = `http://${process.env.VERCEL_URL}`;
      allowedOrigins.push(vercelHttps, vercelHttp);
    }

    // Include frontend URL from environment if set
    if (process.env.FRONTEND_VERCEL_URL) {
      allowedOrigins.push(process.env.FRONTEND_VERCEL_URL);
    }

    // Allow any Vercel app URL (for dynamic deployments)
    if (origin.includes('.vercel.app')) {
      console.log('CORS: Allowing Vercel app:', origin);
      return callback(null, true);
    }

    // Allow any localhost for development
    if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return callback(null, true);
    }

    // Check if origin is in allowed list
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log('CORS: Origin not allowed:', {
      origin,
      allowedOrigins,
      timestamp: new Date().toISOString()
    });
    
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Handle CORS rejections with a clear 403 JSON (especially in serverless)
app.use((err, req, res, next) => {
  if (err && err.message === 'Not allowed by CORS') {
    return res.status(403).json({ success: false, message: 'CORS: Origin not allowed', statusCode: 403 });
  }
  next(err);
});

// Rate limiting - optimized for Vercel deployment
const limiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again later.',
    statusCode: 429
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  // Skip rate limiting for health checks
  skip: (req) => {
    return req.path === '/health' || req.path === '/';
  }
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Serve uploads for dev/local only
app.use('/uploads', express.static(path.join(__dirname, '..', '..', 'uploads')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Campus Navigation API is running',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
    database: {
      connected: mongoose.connection.readyState === 1,
      state: mongoose.connection.readyState,
      host: mongoose.connection.host || 'Not connected'
    },
    config: {
      hasJwtSecret: !!config.jwtSecret,
      hasMongoUri: !!config.mongodbUri,
      nodeEnv: config.nodeEnv,
      isVercel: !!process.env.VERCEL
    }
  });
});

// Database-specific health check endpoint
app.get('/health/db', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      // Test the connection with a ping
      const pingResult = await mongoose.connection.db.admin().ping();
      res.json({
        success: true,
        message: 'Database is connected and responsive',
        timestamp: new Date().toISOString(),
        database: {
          connected: true,
          state: mongoose.connection.readyState,
          host: mongoose.connection.host,
          name: mongoose.connection.name,
          ping: pingResult
        }
      });
    } else {
      res.status(503).json({
        success: false,
        message: 'Database is not connected',
        timestamp: new Date().toISOString(),
        database: {
          connected: false,
          state: mongoose.connection.readyState,
          host: mongoose.connection.host || 'Not connected'
        }
      });
    }
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'Database health check failed',
      timestamp: new Date().toISOString(),
      error: error.message,
      database: {
        connected: false,
        state: mongoose.connection.readyState,
        host: mongoose.connection.host || 'Not connected'
      }
    });
  }
});

// Root message
app.get('/', (req, res) => {
  res.send('Server is live');
});

// Warm-up endpoint to pre-load database connection (Vercel optimization)
app.get('/warmup', async (req, res) => {
  try {
    console.log('🔥 Warm-up endpoint called - pre-loading database connection');
    
    // Force database connection if not connected
    if (mongoose.connection.readyState !== 1) {
      await connectDB();
    }
    
    // Pre-load some basic data to warm up the connection
    const Location = require('./models/Location');
    const User = require('./models/User');
    
    // Simple queries to warm up the database
    await Promise.all([
      Location.countDocuments({ isActive: true }).limit(1),
      User.countDocuments().limit(1)
    ]);
    
    console.log('✅ Warm-up completed successfully');
    res.json({
      success: true,
      message: 'Database warmed up successfully',
      timestamp: new Date().toISOString(),
      database: {
        connected: mongoose.connection.readyState === 1,
        state: mongoose.connection.readyState
      }
    });
  } catch (error) {
    console.error('❌ Warm-up failed:', error);
    res.status(500).json({
      success: false,
      message: 'Warm-up failed',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Database test endpoint
app.get('/test-db', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const User = require('./models/User');

    const dbStatus = {
      connectionState: mongoose.connection.readyState,
      connectionStates: {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
      },
      host: mongoose.connection.host,
      name: mongoose.connection.name,
      port: mongoose.connection.port
    };

    if (mongoose.connection.readyState === 1) {
      // Test a simple query
      const userCount = await User.countDocuments();
      dbStatus.userCount = userCount;
      dbStatus.status = 'Database connected and working';
    } else {
      dbStatus.status = 'Database not connected';
    }

    res.json({
      success: true,
      message: 'Database test completed',
      database: dbStatus,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database test failed',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Apply wakeup middleware to ALL routes - database will wake up on ANY request
app.use(wakeupDatabase);

// API routes with database connection check
app.use('/api/auth', (req, res, next) => checkDatabaseConnection(req, res, next), authRoutes);
app.use('/api/users', (req, res, next) => checkDatabaseConnection(req, res, next), userRoutes);
app.use('/api/locations', locationRoutes); // Some routes need DB check, handled in controller
app.use('/api/departments', departmentRoutes); // Some routes need DB check, handled in controller  
app.use('/api/uploads', (req, res, next) => checkDatabaseConnection(req, res, next), uploadRoutes);
app.use('/api/contact', (req, res, next) => checkDatabaseConnection(req, res, next), contactRoutes);
app.use('/api', healthRoutes); // Health check routes (no DB check needed)

// API 404 handler for remaining API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found',
    statusCode: 404
  });
});

module.exports = app;



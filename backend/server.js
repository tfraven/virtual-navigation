require('dotenv').config();
const app = require('./src/app');

// Global error handler (keep here for local server)
app.use((error, req, res, next) => {
  console.error('Global error handler:', error);
  
  // Mongoose validation error
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map(err => err.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors,
      statusCode: 400
    });
  }
  
  // Mongoose duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `${field} already exists`,
      statusCode: 400
    });
  }
  
  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
      statusCode: 401
    });
  }
  
  if (error.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired',
      statusCode: 401
    });
  }
  
  // Default error
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Internal Server Error',
    statusCode: error.statusCode || 500
  });
});

// Start server (local/dev only). On Vercel, do not listen; Vercel invokes the handler.
const config = require('./src/config/config');
if (!process.env.VERCEL) {
  const PORT = config.port;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`
🚀 Campus Navigation API Server is running!
📍 Environment: ${config.nodeEnv}
🌐 Port: ${PORT}
📊 Database: ${config.mongodbUri}
🔒 JWT Secret: ${config.jwtSecret ? 'Set' : 'Not Set'}
⏰ Started at: ${new Date().toISOString()}
    `);
  });
}

module.exports = app;


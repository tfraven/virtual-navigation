const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const { formatSuccessResponse, formatErrorResponse } = require('../utils/helpers');

const register = async (req, res) => {
  try {
    const { name, email, password, role, department } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json(formatErrorResponse('User with this email already exists', 400));
    }
    const user = new User({ name, email, password, role: role || 'user', department: department || null });
    await user.save();
    const token = generateToken({ id: user._id });
    const userResponse = { ...user.toObject() };
    delete userResponse.password;
    res.status(201).json(formatSuccessResponse({ user: userResponse, token }, 'User registered successfully'));
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json(formatErrorResponse('Server error during registration', 500));
  }
};

const login = async (req, res) => {
  try {
    console.log('Login attempt:', { email: req.body.email, timestamp: new Date().toISOString() });
    
    const { email, password } = req.body;
    
    // Check if email and password are provided
    if (!email || !password) {
      console.log('Missing credentials:', { email: !!email, password: !!password });
      return res.status(400).json(formatErrorResponse('Email and password are required', 400));
    }
    
    // Check database connection first
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      console.error('❌ Database not connected. Ready state:', mongoose.connection.readyState);
      return res.status(503).json(formatErrorResponse('Database connection not available. Please try again later.', 503));
    }
    
    console.log('Looking up user:', email);
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json(formatErrorResponse('Invalid credentials', 401));
    }
    
    if (!user.isActive) {
      console.log('User inactive:', email);
      return res.status(401).json(formatErrorResponse('Account is inactive', 401));
    }
    
    console.log('Comparing password for user:', user._id);
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      console.log('Invalid password for user:', user._id);
      return res.status(401).json(formatErrorResponse('Invalid credentials', 401));
    }
    
    console.log('Password valid, updating last login for user:', user._id);
    user.lastLogin = new Date();
    await user.save();
    
    console.log('Generating token for user:', user._id);
    const token = generateToken({ id: user._id });
    
    user.password = undefined;
    console.log('Login successful for user:', user._id);
    
    res.json(formatSuccessResponse({ user, token }, 'Login successful'));
  } catch (error) {
    console.error('Login error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      code: error.code,
      timestamp: new Date().toISOString()
    });
    
    // Check if it's a database-related error
    if (error.name === 'MongoNetworkError' || error.name === 'MongoServerSelectionError') {
      return res.status(503).json(formatErrorResponse('Database connection lost. Please try again later.', 503));
    }
    
    res.status(500).json(formatErrorResponse('Server error during login', 500));
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json(formatSuccessResponse(user, 'Profile retrieved successfully'));
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json(formatErrorResponse('Server error retrieving profile', 500));
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, email, department } = req.body;
    const userId = req.user._id;
    if (email && email !== req.user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json(formatErrorResponse('Email already in use', 400));
      }
    }
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (department) updateData.department = department;
    const user = await User.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true });
    res.json(formatSuccessResponse(user, 'Profile updated successfully'));
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json(formatErrorResponse('Server error updating profile', 500));
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;
    const user = await User.findById(userId).select('+password');
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json(formatErrorResponse('Current password is incorrect', 400));
    }
    user.password = newPassword;
    await user.save();
    res.json(formatSuccessResponse(null, 'Password changed successfully'));
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json(formatErrorResponse('Server error changing password', 500));
  }
};

const logout = async (req, res) => {
  res.json(formatSuccessResponse(null, 'Logout successful'));
};

module.exports = { register, login, getProfile, updateProfile, changePassword, logout };



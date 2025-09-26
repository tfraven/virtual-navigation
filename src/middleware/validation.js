const { body, param, query, validationResult } = require('express-validator');
const { formatErrorResponse } = require('../utils/helpers');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(
      formatErrorResponse('Validation failed', 400, errors.array())
    );
  }
  next();
};

// User validation rules
const validateUserRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .optional()
    .isIn(['user', 'departmentAdmin', 'superAdmin'])
    .withMessage('Invalid role'),
  body('department')
    .optional()
    .trim(),
  handleValidationErrors
];

const validateUserLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

const validateUserUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('role')
    .optional()
    .isIn(['user', 'departmentAdmin', 'superAdmin'])
    .withMessage('Invalid role'),
  body('department')
    .optional()
    .trim(),
  handleValidationErrors
];

// Location validation rules
const validateLocationCreate = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Location name must be between 2 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  // Department optional
  body('department')
    .optional()
    .trim(),
  body('coordinates.latitude')
    .custom((val) => {
      const num = typeof val === 'number' ? val : parseFloat(val);
      return !Number.isNaN(num) && num >= -90 && num <= 90;
    })
    .withMessage('Latitude must be a number between -90 and 90'),
  body('coordinates.longitude')
    .custom((val) => {
      const num = typeof val === 'number' ? val : parseFloat(val);
      return !Number.isNaN(num) && num >= -180 && num <= 180;
    })
    .withMessage('Longitude must be a number between -180 and 180'),
  handleValidationErrors
];

const validateLocationUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Location name must be between 2 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  body('department')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Department cannot be empty'),
  body('coordinates.latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('coordinates.longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  handleValidationErrors
];

// Department validation rules
const validateDepartmentCreate = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Department name must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  handleValidationErrors
];

// Parameter validation
const validateObjectId = (paramName) => [
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} ID`),
  handleValidationErrors
];

// Query validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors
];

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateUserUpdate,
  validateLocationCreate,
  validateLocationUpdate,
  validateDepartmentCreate,
  validateObjectId,
  validatePagination,
  handleValidationErrors
};


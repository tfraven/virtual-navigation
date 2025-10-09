const Department = require('../models/Department');
const User = require('../models/User');
const Location = require('../models/Location');
const { formatSuccessResponse, formatErrorResponse, getPaginationOptions } = require('../utils/helpers');

const getAllDepartments = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, isActive } = req.query;
    const { skip, limit: limitNumber } = getPaginationOptions(page, limit);

    // Graceful fallback when DB is not connected
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      return res.json(
        formatSuccessResponse(
          { departments: [], pagination: { page: parseInt(page), limit: limitNumber, total: 0, pages: 0 } },
          'Database not connected; returning empty departments'
        )
      );
    }

    const filter = {};
    if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }];
    if (typeof isActive === 'string') filter.isActive = isActive === 'true'; else filter.isActive = true;
    const departments = await Department.find(filter)
      .populate('head', 'name email')
      .skip(skip)
      .limit(limitNumber)
      .sort({ name: 1 });
    const total = await Department.countDocuments(filter);
    res.json(formatSuccessResponse({ departments, pagination: { page: parseInt(page), limit: limitNumber, total, pages: Math.ceil(total / limitNumber) } }, 'Departments retrieved successfully'));
  } catch (error) {
    console.error('Get all departments error:', error);
    // Graceful fallback: return empty list instead of 500
    const { page = 1, limit = 10 } = req.query;
    const { limit: limitNumber } = getPaginationOptions(page, limit);
    return res.json(
      formatSuccessResponse(
        { departments: [], pagination: { page: parseInt(page), limit: limitNumber, total: 0, pages: 0 } },
        'Service unavailable; returning empty departments'
      )
    );
  }
};

const getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const department = await Department.findById(id)
      .populate('head', 'name email')
      .populate('locations', 'name description coordinates isActive');
    if (!department) return res.status(404).json(formatErrorResponse('Department not found', 404));
    res.json(formatSuccessResponse(department, 'Department retrieved successfully'));
  } catch (error) {
    console.error('Get department by ID error:', error);
    res.status(500).json(formatErrorResponse('Server error retrieving department', 500));
  }
};

const createDepartment = async (req, res) => {
  try {
    const { name, description, headId } = req.body;
    const existingDepartment = await Department.findOne({ name });
    if (existingDepartment) return res.status(400).json(formatErrorResponse('Department with this name already exists', 400));
    if (headId) {
      const headUser = await User.findById(headId);
      if (!headUser || !headUser.isActive) return res.status(400).json(formatErrorResponse('Invalid department head user', 400));
    }
    const department = new Department({ name, description, head: headId || null });
    await department.save();
    await department.populate('head', 'name email');
    res.status(201).json(formatSuccessResponse(department, 'Department created successfully'));
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json(formatErrorResponse('Server error creating department', 500));
  }
};

const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, headId, isActive } = req.body;
    const department = await Department.findById(id);
    if (!department) return res.status(404).json(formatErrorResponse('Department not found', 404));
    if (name && name !== department.name) {
      const existingDepartment = await Department.findOne({ name });
      if (existingDepartment) return res.status(400).json(formatErrorResponse('Department name already in use', 400));
    }
    if (headId) {
      const headUser = await User.findById(headId);
      if (!headUser || !headUser.isActive) return res.status(400).json(formatErrorResponse('Invalid department head user', 400));
    }
    const updateData = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (headId !== undefined) updateData.head = headId || null;
    if (typeof isActive === 'boolean') updateData.isActive = isActive;
    const updatedDepartment = await Department.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).populate('head', 'name email');
    res.json(formatSuccessResponse(updatedDepartment, 'Department updated successfully'));
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json(formatErrorResponse('Server error updating department', 500));
  }
};

const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const department = await Department.findById(id);
    if (!department) return res.status(404).json(formatErrorResponse('Department not found', 404));
    const locationCount = await Location.countDocuments({ department: department.name, isActive: true });
    if (locationCount > 0) return res.status(400).json(formatErrorResponse('Cannot delete department with active locations', 400));
    const userCount = await User.countDocuments({ department: department.name, isActive: true });
    if (userCount > 0) return res.status(400).json(formatErrorResponse('Cannot delete department with active users', 400));
    await Department.findByIdAndDelete(id);
    res.json(formatSuccessResponse(null, 'Department deleted successfully'));
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json(formatErrorResponse('Server error deleting department', 500));
  }
};

const getDepartmentStats = async (req, res) => {
  try {
    // Check database connection first
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      console.log(`❌ Database not ready for department stats. State: ${mongoose.connection.readyState}`);
      return res.status(503).json({
        success: false,
        message: 'Database connection not available. Please try again later.',
        statusCode: 503,
        databaseState: mongoose.connection.readyState
      });
    }

    const departments = await Department.find({ isActive: true }).populate('head', 'name email');
    const activeDepartments = departments.filter(dept => dept.isActive).length;
    
    const departmentsWithStats = await Promise.all(
      departments.map(async (dept) => {
        const locationCount = await Location.countDocuments({ department: dept.name, isActive: true });
        const userCount = await User.countDocuments({ department: dept.name, isActive: true });
        return { 
          _id: dept._id,
          name: dept.name,
          description: dept.description,
          locationCount, 
          userCount,
          isActive: dept.isActive,
          updatedAt: dept.updatedAt,
          head: dept.head 
        };
      })
    );
    
    res.json(formatSuccessResponse({ 
      totalDepartments: departments.length, 
      activeDepartments,
      departments: departmentsWithStats 
    }, 'Department statistics retrieved successfully'));
  } catch (error) {
    console.error('Get department stats error:', error);
    res.status(500).json(formatErrorResponse('Server error retrieving department statistics', 500));
  }
};

const getDepartmentUsers = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const { skip, limit: limitNumber } = getPaginationOptions(page, limit);
    const department = await Department.findById(id);
    if (!department) return res.status(404).json(formatErrorResponse('Department not found', 404));
    const users = await User.find({ department: department.name, isActive: true }).skip(skip).limit(limitNumber).sort({ name: 1 });
    const total = await User.countDocuments({ department: department.name, isActive: true });
    res.json(formatSuccessResponse({ users, pagination: { page: parseInt(page), limit: limitNumber, total, pages: Math.ceil(total / limitNumber) } }, 'Department users retrieved successfully'));
  } catch (error) {
    console.error('Get department users error:', error);
    res.status(500).json(formatErrorResponse('Server error retrieving department users', 500));
  }
};

const getDepartmentLocations = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const { skip, limit: limitNumber } = getPaginationOptions(page, limit);
    const department = await Department.findById(id);
    if (!department) return res.status(404).json(formatErrorResponse('Department not found', 404));
    const locations = await Location.find({ department: department.name, isActive: true }).populate('createdBy', 'name email').skip(skip).limit(limitNumber).sort({ name: 1 });
    const total = await Location.countDocuments({ department: department.name, isActive: true });
    res.json(formatSuccessResponse({ locations, pagination: { page: parseInt(page), limit: limitNumber, total, pages: Math.ceil(total / limitNumber) } }, 'Department locations retrieved successfully'));
  } catch (error) {
    console.error('Get department locations error:', error);
    res.status(500).json(formatErrorResponse('Server error retrieving department locations', 500));
  }
};

module.exports = { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment, getDepartmentStats, getDepartmentUsers, getDepartmentLocations };



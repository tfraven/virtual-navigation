const Location = require('../models/Location');
const { formatSuccessResponse, formatErrorResponse, getPaginationOptions, deleteFile } = require('../utils/helpers');
const path = require('path');
const cloudinary = require('cloudinary').v2;
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const getAllLocations = async (req, res) => {
  try {
    const { page = 1, limit = 10, department, search, isActive } = req.query;
    const { skip, limit: limitNumber } = getPaginationOptions(page, limit);

    // Graceful fallback when DB is not connected (e.g., missing env on serverless)
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      return res.json(
        formatSuccessResponse(
          { locations: [], pagination: { page: parseInt(page), limit: limitNumber, total: 0, pages: 0 } },
          'Database not connected; returning empty locations'
        )
      );
    }

    const filter = {};
    if (department) filter.department = new RegExp(department, 'i');
    if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }];
    if (typeof isActive === 'string') filter.isActive = isActive === 'true'; else filter.isActive = true;
    const locations = await Location.find(filter).populate('createdBy', 'name email').skip(skip).limit(limitNumber).sort({ createdAt: -1 });
    const total = await Location.countDocuments(filter);
    res.json(formatSuccessResponse({ locations, pagination: { page: parseInt(page), limit: limitNumber, total, pages: Math.ceil(total / limitNumber) } }, 'Locations retrieved successfully'));
  } catch (error) {
    console.error('Get all locations error:', error);
    // Graceful fallback: return empty list instead of 500
    const { page = 1, limit = 10 } = req.query;
    const { limit: limitNumber } = getPaginationOptions(page, limit);
    return res.json(
      formatSuccessResponse(
        { locations: [], pagination: { page: parseInt(page), limit: limitNumber, total: 0, pages: 0 } },
        'Service unavailable; returning empty locations'
      )
    );
  }
};

const getLocationById = async (req, res) => {
  try {
    const { id } = req.params;
    const location = await Location.findById(id).populate('createdBy', 'name email');
    if (!location) return res.status(404).json(formatErrorResponse('Location not found', 404));
    res.json(formatSuccessResponse(location, 'Location retrieved successfully'));
  } catch (error) {
    console.error('Get location by ID error:', error);
    res.status(500).json(formatErrorResponse('Server error retrieving location', 500));
  }
};

const createLocation = async (req, res) => {
  try {
    let { name, description, department, coordinates, category, imageUrls, audioUrls, videoUrl, view360Url } = req.body;
    if (typeof coordinates === 'string') {
      try { coordinates = JSON.parse(coordinates); } catch { return res.status(400).json(formatErrorResponse('Invalid coordinates format', 400)); }
    }
    const existingLocation = await Location.findOne({ name });
    if (existingLocation) return res.status(400).json(formatErrorResponse('Location with this name already exists', 400));
    // department optional; if departmentAdmin, still restrict to their dept if provided
    if (req.user.role === 'departmentAdmin' && department && department !== req.user.department) return res.status(403).json(formatErrorResponse('You can only create locations for your department', 403));
    const location = new Location({ name, description, department: department || '', coordinates, category: category || 'academic', createdBy: req.user._id });
    if (imageUrls && Array.isArray(imageUrls)) location.images = imageUrls;
    if (audioUrls && Array.isArray(audioUrls)) location.audio = audioUrls;
    if (videoUrl) location.video = videoUrl;
    if (view360Url) location.view360 = view360Url;
    await location.save();
    await location.populate('createdBy', 'name email');
    res.status(201).json(formatSuccessResponse(location, 'Location created successfully'));
  } catch (error) {
    console.error('Create location error:', error);
    res.status(500).json(formatErrorResponse('Server error creating location', 500));
  }
};

const updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, department, coordinates, isActive, category, imageUrls, audioUrls, videoUrl, view360Url } = req.body;
    const location = await Location.findById(id);
    if (!location) return res.status(404).json(formatErrorResponse('Location not found', 404));
    if (req.user.role === 'departmentAdmin') {
      const isAssigned = (req.user.assignedLocations || []).map(String).includes(location._id.toString());
      if (!isAssigned) return res.status(403).json(formatErrorResponse('You can only modify locations assigned to you', 403));
    }
    if (name && name !== location.name) {
      const existingLocation = await Location.findOne({ name });
      if (existingLocation) return res.status(400).json(formatErrorResponse('Location name already in use', 400));
    }
    if (req.user.role === 'departmentAdmin' && department && department !== location.department) return res.status(403).json(formatErrorResponse('Department admins cannot change a location\'s department', 403));
    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (category) updateData.category = category;
    if (department !== undefined && req.user.role === 'superAdmin') updateData.department = department;
    if (coordinates) updateData.coordinates = coordinates;
    if (typeof isActive === 'boolean') updateData.isActive = isActive;
    if (imageUrls && Array.isArray(imageUrls)) updateData.images = imageUrls;
    if (audioUrls && Array.isArray(audioUrls)) updateData.audio = audioUrls;
    if (videoUrl !== undefined) updateData.video = videoUrl;
    if (view360Url !== undefined) updateData.view360 = view360Url;
    const updatedLocation = await Location.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).populate('createdBy', 'name email');
    res.json(formatSuccessResponse(updatedLocation, 'Location updated successfully'));
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json(formatErrorResponse('Server error updating location', 500));
  }
};

const deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const location = await Location.findById(id);
    if (!location) return res.status(404).json(formatErrorResponse('Location not found', 404));
    if (req.user.role === 'departmentAdmin' && location.department !== req.user.department) return res.status(403).json(formatErrorResponse('You can only delete locations in your department', 403));
    if (location.images && location.images.length > 0) {
      for (const image of location.images) {
        await deleteFile(path.join('./uploads/images', path.basename(image)));
      }
    }
    if (location.audio) await deleteFile(path.join('./uploads/audio', path.basename(location.audio)));
    if (location.view360) await deleteFile(path.join('./uploads/360views', path.basename(location.view360)));
    await Location.findByIdAndDelete(id);
    res.json(formatSuccessResponse(null, 'Location deleted successfully'));
  } catch (error) {
    console.error('Delete location error:', error);
    res.status(500).json(formatErrorResponse('Server error deleting location', 500));
  }
};

const uploadLocationFiles = async (req, res) => {
  try {
    const { id } = req.params;
    const location = await Location.findById(id);
    if (!location) return res.status(404).json(formatErrorResponse('Location not found', 404));
    if (req.user.role === 'departmentAdmin' && location.department !== req.user.department) return res.status(403).json(formatErrorResponse('You can only upload files for locations in your department', 403));
    const uploadToCloud = async (fileBuffer, folder, resource_type = 'image') => {
      const uploadOptions = { folder, resource_type };
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
          if (error) return reject(error);
          resolve(result.secure_url);
        });
        stream.end(fileBuffer);
      });
    };
    const updateData = {};
    if (req.files && req.files.images) {
      const urls = [];
      for (const f of req.files.images) {
        const url = await uploadToCloud(f.buffer, 'locations/images', 'image');
        urls.push(url);
      }
      updateData.images = [...(location.images || []), ...urls];
    }
    if (req.files && req.files.audio) {
      const audioUrls = [];
      for (const f of req.files.audio) {
        const url = await uploadToCloud(f.buffer, 'locations/audio', 'video');
        audioUrls.push(url);
      }
      updateData.audio = [...(location.audio || []), ...audioUrls];
    }
    if (req.files && req.files.video && req.files.video[0]) {
      const url = await uploadToCloud(req.files.video[0].buffer, 'locations/video', 'video');
      updateData.video = url;
    }
    if (req.files && req.files.view360 && req.files.view360[0]) {
      const url = await uploadToCloud(req.files.view360[0].buffer, 'locations/view360', 'image');
      updateData.view360 = url;
    }
    const updatedLocation = await Location.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).populate('createdBy', 'name email');
    res.json(formatSuccessResponse(updatedLocation, 'Files uploaded successfully'));
  } catch (error) {
    console.error('Upload location files error:', error);
    res.status(500).json(formatErrorResponse('Server error uploading files', 500));
  }
};

const getLocationsByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    const locations = await Location.find({ department: new RegExp(department, 'i'), isActive: true }).populate('createdBy', 'name email').sort({ name: 1 });
    res.json(formatSuccessResponse(locations, 'Department locations retrieved successfully'));
  } catch (error) {
    console.error('Get locations by department error:', error);
    res.status(500).json(formatErrorResponse('Server error retrieving department locations', 500));
  }
};

const getLocationStats = async (req, res) => {
  try {
    // Check database connection first
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      console.log(`❌ Database not ready for location stats. State: ${mongoose.connection.readyState}`);
      return res.status(503).json({
        success: false,
        message: 'Database connection not available. Please try again later.',
        statusCode: 503,
        databaseState: mongoose.connection.readyState
      });
    }

    const stats = await Location.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$department', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
    const totalLocations = await Location.countDocuments({ isActive: true });
    res.json(formatSuccessResponse({ totalLocations, departmentDistribution: stats }, 'Location statistics retrieved successfully'));
  } catch (error) {
    console.error('Get location stats error:', error);
    res.status(500).json(formatErrorResponse('Server error retrieving location statistics', 500));
  }
};

module.exports = { getAllLocations, getLocationById, createLocation, updateLocation, deleteLocation, uploadLocationFiles, getLocationsByDepartment, getLocationStats };



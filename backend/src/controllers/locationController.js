const Location = require('../models/Location');
const { formatSuccessResponse, formatErrorResponse, getPaginationOptions, deleteFile } = require('../utils/helpers');
const path = require('path');
const cloudinary = require('cloudinary').v2;
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Simple in-memory cache for locations (serverless-friendly)
const locationCache = {
  data: null,
  timestamp: 0,
  ttl: 30000, // 30 seconds cache
};

// Cache helper functions
const getCachedLocations = () => {
  const now = Date.now();
  if (locationCache.data && (now - locationCache.timestamp) < locationCache.ttl) {
    return locationCache.data;
  }
  return null;
};

const setCachedLocations = (data) => {
  locationCache.data = data;
  locationCache.timestamp = Date.now();
};

const clearLocationCache = () => {
  locationCache.data = null;
  locationCache.timestamp = 0;
};

const getAllLocations = async (req, res) => {
  try {
    const { page = 1, limit = 10, department, search, isActive } = req.query;
    const { skip, limit: limitNumber } = getPaginationOptions(page, limit);

    // Check if we can use cached data (only for basic queries without filters)
    const hasFilters = department || search || isActive;
    if (!hasFilters && page == 1 && limit <= 50) {
      const cachedData = getCachedLocations();
      if (cachedData) {
        console.log('🚀 Returning cached locations data');
        return res.json(cachedData);
      }
    }

    // Graceful fallback when DB is not connected (e.g., missing env on serverless)
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) {
      // Try to return cached data even if DB is down
      const cachedData = getCachedLocations();
      if (cachedData) {
        console.log('⚠️ Database down, returning cached locations');
        return res.json(cachedData);
      }
      
      return res.json(
        formatSuccessResponse(
          { locations: [], pagination: { page: parseInt(page), limit: limitNumber, total: 0, pages: 0 } },
          'Database not connected; returning empty locations'
        )
      );
    }

    // Build optimized query
    const filter = {};
    if (department) filter.department = new RegExp(department, 'i');
    if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }];
    if (typeof isActive === 'string') filter.isActive = isActive === 'true'; else filter.isActive = true;
    
    // Optimized query with select only needed fields for better performance
    const locations = await Location.find(filter)
      .select('name description department category coordinates images audio video view360 isActive createdAt createdBy')
      .populate('createdBy', 'name email')
      .skip(skip)
      .limit(limitNumber)
      .sort({ createdAt: -1 })
      .lean(); // Use lean() for better performance
    
    const total = await Location.countDocuments(filter);
    
    const result = formatSuccessResponse(
      { locations, pagination: { page: parseInt(page), limit: limitNumber, total, pages: Math.ceil(total / limitNumber) } }, 
      'Locations retrieved successfully'
    );

    // Cache the result if it's a basic query
    if (!hasFilters && page == 1 && limit <= 50) {
      setCachedLocations(result);
      console.log('💾 Cached locations data');
    }

    res.json(result);
  } catch (error) {
    console.error('Get all locations error:', error);
    
    // Try to return cached data on error
    const cachedData = getCachedLocations();
    if (cachedData) {
      console.log('⚠️ Error occurred, returning cached locations');
      return res.json(cachedData);
    }
    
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
    let { name, description, department, coordinates, category, imageUrls, audioUrls, videoUrl, view360Url, imageDescriptions, audioDescriptions, videoDescription, view360Description } = req.body;
    
    console.log('📥 Received location data:', {
      name,
      description: description?.substring(0, 50) + '...',
      imageUrls: imageUrls?.length || 0,
      audioUrls: audioUrls?.length || 0,
      videoUrl: !!videoUrl,
      view360Url: !!view360Url,
      imageDescriptions: imageDescriptions?.length || 0,
      audioDescriptions: audioDescriptions?.length || 0,
      videoDescription: videoDescription?.substring(0, 50) + '...' || 'none',
      view360Description: view360Description?.substring(0, 50) + '...' || 'none'
    });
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
    if (imageDescriptions && Array.isArray(imageDescriptions)) location.imageDescriptions = imageDescriptions;
    if (audioDescriptions && Array.isArray(audioDescriptions)) location.audioDescriptions = audioDescriptions;
    if (videoDescription) location.videoDescription = videoDescription;
    if (view360Description) location.view360Description = view360Description;
    await location.save();
    await location.populate('createdBy', 'name email');
    
    // Clear cache when new location is created
    clearLocationCache();
    console.log('🗑️ Location cache cleared after creation');
    
    res.status(201).json(formatSuccessResponse(location, 'Location created successfully'));
  } catch (error) {
    console.error('Create location error:', error);
    res.status(500).json(formatErrorResponse('Server error creating location', 500));
  }
};

const updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, department, coordinates, isActive, category, imageUrls, audioUrls, videoUrl, view360Url, imageDescriptions, audioDescriptions, videoDescription, view360Description } = req.body;
    
    console.log('📥 Received update data:', {
      id,
      name,
      description: description?.substring(0, 50) + '...',
      imageUrls: imageUrls?.length || 0,
      audioUrls: audioUrls?.length || 0,
      videoUrl: !!videoUrl,
      view360Url: !!view360Url,
      imageDescriptions: imageDescriptions?.length || 0,
      audioDescriptions: audioDescriptions?.length || 0,
      videoDescription: videoDescription?.substring(0, 50) + '...' || 'none',
      view360Description: view360Description?.substring(0, 50) + '...' || 'none'
    });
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
    if (imageDescriptions !== undefined) updateData.imageDescriptions = imageDescriptions;
    if (audioDescriptions !== undefined) updateData.audioDescriptions = audioDescriptions;
    if (videoDescription !== undefined) updateData.videoDescription = videoDescription;
    if (view360Description !== undefined) updateData.view360Description = view360Description;
    const updatedLocation = await Location.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).populate('createdBy', 'name email');
    
    // Clear cache when location is updated
    clearLocationCache();
    console.log('🗑️ Location cache cleared after update');
    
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
    
    // Clear cache when location is deleted
    clearLocationCache();
    console.log('🗑️ Location cache cleared after deletion');
    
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
    
    // Calculate new locations this week
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const newLocationsThisWeek = await Location.countDocuments({ 
      isActive: true, 
      createdAt: { $gte: oneWeekAgo } 
    });
    
    res.json(formatSuccessResponse({ 
      totalLocations, 
      newLocationsThisWeek,
      departmentDistribution: stats 
    }, 'Location statistics retrieved successfully'));
  } catch (error) {
    console.error('Get location stats error:', error);
    res.status(500).json(formatErrorResponse('Server error retrieving location statistics', 500));
  }
};

module.exports = { getAllLocations, getLocationById, createLocation, updateLocation, deleteLocation, uploadLocationFiles, getLocationsByDepartment, getLocationStats };



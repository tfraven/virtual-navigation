const multer = require('multer');
const { validateFileType } = require('../utils/helpers');
const config = require('../config/config');

// Use memory storage to be compatible with serverless (Vercel)
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  let allowedTypes;
  switch (file.fieldname) {
    case 'images':
    case 'view360':
      allowedTypes = ['.jpg', '.jpeg', '.png', '.gif'];
      break;
    case 'audio':
      allowedTypes = ['.mp3', '.wav', '.ogg'];
      break;
    case 'video':
      allowedTypes = ['.mp4', '.webm', '.mov'];
      break;
    default:
      allowedTypes = ['.jpg', '.jpeg', '.png', '.gif', '.mp3', '.wav', '.ogg', '.mp4', '.webm', '.mov'];
  }
  if (validateFileType(file, allowedTypes)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`), false);
  }
};

// Remove hard limits on file size and count to allow large/many uploads.
// Note: Cloudinary and platform limits may still apply at upload time.
const upload = multer({
  storage,
  fileFilter
});

const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ success: false, message: error.message || 'Upload error', statusCode: 400 });
  }
  if (error.message && error.message.includes('Invalid file type')) {
    return res.status(400).json({ success: false, message: error.message, statusCode: 400 });
  }
  next(error);
};

const uploadImages = upload.array('images');
const uploadAudio = upload.array('audio');
const uploadView360 = upload.any();
const uploadMixed = upload.any();

module.exports = { uploadImages, uploadAudio, uploadView360, uploadMixed, handleUploadError };



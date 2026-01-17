const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const DataUriParser = require('datauri/parser');
const path = require('path');
const AppError = require('./ApiError');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Multer storage
const storage = multer.memoryStorage();

// File filter for images only
const imageFileFilter = (req, file, cb) => {
  const allowedImageTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
  ];

  if (allowedImageTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    console.error(`Image upload rejected - mimetype: ${file.mimetype}, filename: ${file.originalname}`);
    cb(new AppError(`Invalid image type: ${file.mimetype}. Please upload only JPEG, PNG, GIF, or WebP images.`, 400), false);
  }
};

// File filter for videos only
const videoFileFilter = (req, file, cb) => {
  const allowedVideoTypes = [
    'video/mp4',
    'video/mpeg',
    'video/quicktime',
    'video/x-msvideo',
    'video/x-matroska',
    'video/webm',
    'video/ogg',
  ];

  if (allowedVideoTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    console.error(`Video upload rejected - mimetype: ${file.mimetype}, filename: ${file.originalname}`);
    cb(new AppError(`Invalid video type: ${file.mimetype}. Please upload only MP4, MOV, AVI, MKV, or WebM videos.`, 400), false);
  }
};

// File filter for documents (PDFs, Word docs, etc.)
const documentFileFilter = (req, file, cb) => {
  const allowedDocTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ];

  if (allowedDocTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    console.error(`Document upload rejected - mimetype: ${file.mimetype}, filename: ${file.originalname}`);
    cb(new AppError(`Invalid document type: ${file.mimetype}. Please upload PDF, Word, or Excel files.`, 400), false);
  }
};

// Upload middlewares for images
const uploadImage = multer({
  storage: storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB for images
});

// Upload middlewares for videos
const uploadVideo = multer({
  storage: storage,
  fileFilter: videoFileFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB for videos
});

// Upload middlewares for documents
const uploadDocument = multer({
  storage: storage,
  fileFilter: documentFileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB for documents
});

// Export single file middlewares with appropriate field names
exports.uploadSingleImage = uploadImage.single('image');
exports.uploadSingleVideo = uploadVideo.single('video');
exports.uploadSingleDocument = uploadDocument.single('document');

// Export multiple files middlewares
exports.uploadMultipleImages = uploadImage.array('images', 10);
exports.uploadMultipleVideos = uploadVideo.array('videos', 5);

// Legacy exports (for backward compatibility)
exports.uploadSingleFileMiddleware = uploadImage.single('file');
exports.uploadFileMiddleware = uploadImage.array('file', 10);

// Helper to convert buffer to data URI
const parser = new DataUriParser();
const formatBufferToDataUri = (file) =>
  parser.format(path.extname(file.originalname).toString(), file.buffer);

// Upload to Cloudinary helper function
exports.uploadToCloudinary = async (file) => {
  try {
    const dataUri = formatBufferToDataUri(file);
    let folder = 'business-verification-files';
    let resourceType = 'auto';

    if (file.mimetype.startsWith('image')) {
      folder = 'business-profile-pictures';
      resourceType = 'image';
    } else if (file.mimetype.startsWith('video')) {
      folder = 'post-videos';
      resourceType = 'video';
    } else if (file.mimetype === 'application/pdf') {
      folder = 'documents';
      resourceType = 'raw';
    } else {
      folder = 'uploads';
      resourceType = 'raw';
    }

    const result = await cloudinary.uploader.upload(dataUri.content, {
      folder: folder,
      resource_type: resourceType,
      timeout: 60000, // 60 second timeout for large files
    });

    return result;
  } catch (err) {
    console.error('Cloudinary upload error:', {
      message: err.message,
      stack: err.stack,
      name: err.name,
    });
    throw new AppError(`Failed to upload file to cloud storage: ${err.message}`, 500);
  }
};
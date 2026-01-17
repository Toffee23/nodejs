// // utils/imageUpload.js - Image upload utility with Multer and Cloudinary
// const multer = require('multer');
// const { CloudinaryStorage } = require('multer-storage-cloudinary');
// const cloudinary = require('cloudinary').v2;

// // Configure Cloudinary
// cloudinary.config({
//     cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//     api_key: process.env.CLOUDINARY_API_KEY,
//     api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// // Configure Multer storage for Cloudinary
// const storage = new CloudinaryStorage({
//     cloudinary: cloudinary,
//     params: {
//         folder: 'uploads', // Change this to any folder name you want inside Cloudinary
//         allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
//         public_id: (req, file) =>
//         Date.now().toString() + '-' + file.originalname.split('.')[0], // Unique filename
//     },
// });

// // Multer middleware
// const upload = multer({
//     storage,
//     limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
//     fileFilter: (req, file, cb) => {
//         if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
//         return cb(new Error('Only image files are allowed!'));
//         }
//         cb(null, true);
//     },
// });

// module.exports = upload;

const express = require('express');
const businessController = require('../controllers/business.controller.js');
const authMiddleware = require('../middlewares/auth.js');
const { uploadFileMiddleware, uploadSingleVideo, uploadSingleDocument } = require('../utils/imageUpload.js')
const { uploadSingleFileMiddleware } = require('../utils/imageUpload.js')
const multer = require('multer');
const path = require('path');

const router = express.Router();


const storage = multer.memoryStorage(); // Store file in memory for Cloudinary
const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|webp|gif/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);
        if (extname && mimetype) {
        return cb(null, true);
        }
        cb(new ApiError('Please upload an image file (jpeg, jpg, png, webp, gif)', 400));
    },
});


/**
 * @swagger
 * /api/image/upload-image:
 *   post:
 *     summary: Upload an image to Cloudinary
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/UploadImageRequest'
 *     responses:
 *       200:
 *         description: Successful image upload
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Image uploaded successfully
 *                 imageUrl:
 *                   type: string
 *                   example: https://res.cloudinary.com/your_cloud_name/image/upload/v123456789/image.jpg
 *       400:
 *         description: Bad request (e.g., no file provided or invalid file type)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized (e.g., invalid or missing token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/upload-image', authMiddleware, upload.single('image'), businessController.uploadImage);

/**
 * @swagger
 * /api/image/upload-images:
 *   post:
 *     summary: Upload multiple images to Cloudinary
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                type: array
 *                items:
 *                  type: string
 *                  format: binary
 *                maxItems: 10
 *                description: Array of image files to upload (jpeg, jpg, png, gif). Max 10 images. 
 *     responses:
 *       200:
 *         description: Successful image upload
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Image uploaded successfully
 *                 imageUrl:
 *                   type: array
 *                   example: 
 *                    - https://res.cloudinary.com/your_cloud_name/image/upload/v123456789/image.jpg
 *                    - https://res.cloudinary.com/your_cloud_name/image/upload/v123456789/image2.jpg
 *       400:
 *         description: Bad request (e.g., no file provided or invalid file type)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized (e.g., invalid or missing token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/upload-images', authMiddleware, upload.array('image', 10), businessController.uploadImages);

/**
 * @swagger
 * /api/image/upload-video:
 *   post:
 *     summary: Upload a single video to Cloudinary
 *     description: Allows authenticated users to upload a video file (MP4, MOV, AVI, MKV, WebM). File is stored in memory and uploaded to Cloudinary.
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               video:
 *                 type: string
 *                 format: binary
 *                 description: Video file to upload (max 100MB)
 *             required:
 *               - video
 *     responses:
 *       200:
 *         description: Video uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Video uploaded successfully
 *                 videoUrl:
 *                   type: string
 *                   example: https://res.cloudinary.com/your_cloud_name/video/upload/v123456789/video.mp4
 *                 publicId:
 *                   type: string
 *                   example: post-videos/abc123
 *       400:
 *         description: Bad request (invalid file type, no file, or file too large)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error during upload
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/upload-video', authMiddleware, uploadSingleVideo, businessController.uploadVideo);

/**
 * @swagger
 * /api/image/upload-document:
 *   post:
 *     summary: Upload a document (PDF, Word, Excel)
 *     description: Allows authenticated users to upload document files. Supported types include PDF, DOC, DOCX, XLS, XLSX.
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               document:
 *                 type: string
 *                 format: binary
 *                 description: Document file to upload (max 50MB)
 *             required:
 *               - document
 *     responses:
 *       200:
 *         description: Document uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Document uploaded successfully
 *                 documentUrl:
 *                   type: string
 *                   example: https://res.cloudinary.com/your_cloud_name/raw/upload/v123456789/documents/file.pdf
 *                 publicId:
 *                   type: string
 *                   example: documents/resume_abc123
 *       400:
 *         description: Bad request (invalid file type, no file, or file too large)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/upload-document', authMiddleware, uploadSingleDocument, businessController.uploadDocument);


module.exports = router;
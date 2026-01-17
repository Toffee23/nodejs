const express = require('express');
const businessController = require('../controllers/business.controller.js');
const authMiddleware = require('../middlewares/auth.js');
const { uploadSingleFileMiddleware } = require('../utils/imageUpload.js')

const router = express.Router();

/**
 * @swagger
 * /api/file/upload-file:
 *   post:
 *     summary: Upload a single file to Cloudinary
 *     description: Uploads a single file (file types like PDF) to Cloudinary. Requires authentication via JWT token.
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/UploadFileRequest'
 *     responses:
 *       200:
 *         description: Successful file upload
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
 *                   example: File uploaded successfully
 *                 fileUrl:
 *                   type: string
 *                   example: https://res.cloudinary.com/your_cloud_name/image/upload/v1234567890/business-profile-pictures/image1.jpg
 *                   description: The secure URL of the uploaded file
 *                 publicId:
 *                   type: string
 *                   example: business-profile-pictures/image1
 *                   description: The Cloudinary public ID for the uploaded file
 *       400:
 *         description: Bad request (e.g., no file provided)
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
 *
 * components:
 *   schemas:
 *     UploadFileRequest:
 *       type: object
 *       properties:
 *         file:
 *           type: string
 *           format: binary
 *           description: The file to upload (e.g., image.jpg, video.mp4, doc.pdf). Max size 5MB.
 *       required:
 *         - file
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: No file provided.
 */
router.post('/upload-file', authMiddleware, uploadSingleFileMiddleware, businessController.uploadFile);


module.exports = router;
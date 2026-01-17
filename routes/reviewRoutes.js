const express = require('express');
const { uploadSingleFileMiddleware } = require('../utils/imageUpload.js')
const auth = require('../middlewares/auth.js');
const multer = require('multer');
const path = require('path');
const {
    createReview,
    createPersonalReview,
    editGeneralReview,
    deleteGeneralReview,
    likeGeneralReview,
    commentOnGeneralReview,
    shareGeneralReview,
    getGeneralFeed,
    deleteReviewComment,
    getReviewById,
    searchReviews,
    deleteReview
} = require('../controllers/reviewController.js');

const router = express.Router();

const storage = multer.memoryStorage(); // Store file in memory for Cloudinary
const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);
        if (extname && mimetype) {
        return cb(null, true);
        }
        cb(new ApiError('Please upload an image file (jpeg, jpg, png, gif)', 400));
    },
});

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: Create a new general review
 *     description: |
 *       Creates a new general review with a **rating (1-5)**, **text**, and an **optional image** as a base64-encoded string (uploaded to Cloudinary on the server).  
 *       **Authentication required** via JWT.
 *     tags: [General Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Star rating for the review
 *                 example: 5
 *               text:
 *                 type: string
 *                 minLength: 1
 *                 description: The review text content
 *                 example: "Amazing experience at the new café!"
 *               image:
 *                 type: string
 *                 format: byte
 *                 description: Optional base64-encoded image (jpeg, jpg, png, gif)
 *                 example: ""
 *             required:
 *               - rating
 *               - text
 *     responses:
 *       201:
 *         description: Review created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 review:
 *                   $ref: '#/components/schemas/GeneralReviewResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/', auth, createReview);

/**
 * @swagger
 * /api/reviews/search:
 *   get:
 *     summary: Search reviews by keyword
 *     description: |
 *       Full-text search through all review content (text field). 
 *       Returns matching reviews with author info, rating, images, likes/comments count, and formatted timeframe.
 *       Ideal for global search or "Explore" tab.
 *     tags: [General Reviews]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *           minLength: 2
 *         required: true
 *         description: Search keyword (case-insensitive). Minimum 2 characters.
 *         example: coffee
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 5
 *           maximum: 50
 *           default: 30
 *         description: Number of reviews to return (max 50)
 *         example: 20
 * 
 *     responses:
 *       200:
 *         description: Reviews found matching the search query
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
 *                   example: "Reviews found"
 *                 count:
 *                   type: integer
 *                   example: 12
 *                 reviews:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "673f9a1b2c3d4e5f60718293"
 *                       userId:
 *                         type: string
 *                         example: "66f1a2b3c4d5e6f7g8h9i0j1"
 *                       username:
 *                         type: string
 *                         example: "sarah_traveler"
 *                       userProfilePicture:
 *                         type: string
 *                         nullable: true
 *                         example: "https://cdn.app.com/sarah.jpg"
 *                       rating:
 *                         type: integer
 *                         minimum: 1
 *                         maximum: 5
 *                         example: 5
 *                       text:
 *                         type: string
 *                         example: "Best coffee experience ever! The ambiance is unreal."
 *                       image:
 *                         type: string
 *                         nullable: true
 *                         example: "https://cdn.app.com/review-coffee.jpg"
 *                       taggedUsers:
 *                         type: array
 *                         items:
 *                           type: string
 *                         description: Array of user IDs tagged in the review
 *                       likes:
 *                         type: integer
 *                         example: 89
 *                       commentsCount:
 *                         type: integer
 *                         example: 14
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2025-11-24T14:22:10.123Z"
 *                       timeframe:
 *                         type: string
 *                         example: "2 days ago"
 *       400:
 *         description: Search query too short or missing
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Search query must be at least 2 characters."
 *       404:
 *         description: No reviews found for the given keyword
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "No reviews found matching your search."
 *       500:
 *         description: Server error
 */
router.get('/search', searchReviews);


/**
 * @swagger
 * /api/reviews/{reviewId}:
 *   patch:
 *     summary: Edit an existing review
 *     description: Updates rating and/or text of the authenticated user's own review.
 *     tags: [General Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: reviewId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EditReviewRequest'
 *     responses:
 *       200:
 *         description: Review updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 review:
 *                   $ref: '#/components/schemas/GeneralReviewResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.patch('/:reviewId', auth, editGeneralReview);

/**
 * @swagger
 * /api/reviews/{reviewId}:
 *   delete:
 *     summary: Delete a review
 *     description: Permanently removes the authenticated user's own review.
 *     tags: [General Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: reviewId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Review deleted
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
 *                   example: Review deleted
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.delete('/:reviewId', auth, deleteGeneralReview);

/**
 * @swagger
 * /api/reviews/{reviewId}/like:
 *   post:
 *     summary: Like / unlike a review
 *     description: Toggles the authenticated user's like on the review.
 *     tags: [General Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: reviewId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Like toggled
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 likes:
 *                   type: integer
 *                   example: 23
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/:reviewId/like', auth, likeGeneralReview);

/**
 * @swagger
 * /api/reviews/{reviewId}/comment:
 *   post:
 *     summary: Add a comment to a review
 *     description: Posts a comment from the authenticated user. Supports optional image URL.
 *     tags: [General Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: reviewId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *                 minLength: 1
 *                 example: "Great point!"
 *               image:
 *                 type: string
 *                 nullable: true
 *                 example: ""
 *                 description: Optional image URL for the comment. Can be empty string if no image.
 *             required:
 *               - text
 *     responses:
 *       200:
 *         description: Comment added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 comment:
 *                   $ref: '#/components/schemas/CommentResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CommentResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *         userId:
 *           type: string
 *           example: "507f1f77bcf86cd799439012"
 *         username:
 *           type: string
 *           example: "john_doe"
 *         userProfilePicture:
 *           type: string
 *           nullable: true
 *           example: "https://example.com/avatar.jpg"
 *         text:
 *           type: string
 *           example: "Great point!"
 *         image:
 *           type: string
 *           nullable: true
 *           example: ""
 *           description: URL of the image attached to the comment. Empty string if no image.
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2025-11-16T15:43:00.000Z"
 *         timeframe:
 *           type: string
 *           example: "2 minutes ago"
 *       required:
 *         - _id
 *         - userId
 *         - text
 *         - createdAt
 *         - timeframe
 */
router.post('/:reviewId/comment', auth, commentOnGeneralReview);

/**
 * @swagger
 * /api/reviews/{reviewId}/share:
 *   post:
 *     summary: Share a review (increments share count)
 *     description: Public endpoint – increments share count and returns ready-to-use social links.
 *     tags: [General Reviews]
 *     parameters:
 *       - name: reviewId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Share count incremented
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 shareCount:
 *                   type: integer
 *                   example: 12
 *                 shareLinks:
 *                   type: object
 *                   properties:
 *                     twitter:
 *                       type: string
 *                       format: uri
 *                     whatsapp:
 *                       type: string
 *                       format: uri
 *                     facebook:
 *                       type: string
 *                       format: uri
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/:reviewId/share', shareGeneralReview);  // Public

/**
 * @swagger
 * /api/reviews/feed:
 *   get:
 *     summary: Get the public review feed
 *     description: Returns all general reviews sorted newest-first, with populated user data, comments, timeframe and share links.
 *     tags: [General Reviews]
 *     responses:
 *       200:
 *         description: List of reviews
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/GeneralReviewResponse'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/feed', getGeneralFeed);

/**
 * @swagger
 * /api/reviews/{reviewId}:
 *   get:
 *     summary: Get a single review by ID
 *     description: Returns a single review with author info, comments and timeframe.
 *     tags: [General Reviews]
 *     parameters:
 *       - name: reviewId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *     responses:
 *       200:
 *         description: Review found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 review:
 *                   $ref: '#/components/schemas/GeneralReviewResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/:reviewId', getReviewById);

/**
 * @swagger
 * /api/reviews/{reviewId}/comments/{commentId}:
 *   delete:
 *     summary: Delete a comment
 *     description: Removes a comment from a review (only comment author or review owner can delete).
 *     tags: [General Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: reviewId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Review ID
 *       - name: commentId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Comment deleted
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
 *                   example: Comment deleted successfully.
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.delete('/:reviewId/comments/:commentId', auth, deleteReviewComment);

router.delete('/:reviewId', auth, deleteReview);

module.exports = router;
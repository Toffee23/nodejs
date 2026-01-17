const express = require('express');
const {getBusinessShowcase, getPersonalShowcase, commentOnShowcasePost, 
    likeShowcasePost, saveShowcasePost, sendShowcasePost, searchShowcase, reviewShowcasePost, getSingleShowcase} = require('../controllers/showcaseController.js');
const auth = require('../middlewares/auth.js');

const router = express.Router();
/**
 * @swagger
 * /api/showcase/people:
 *   get:
 *     summary: Get people showcase with images
 *     tags: [Showcase]
 *     description: Retrieves a list of people details on the platform, each with their name, unique ID, and up to 3 images previously uploaded to their profile/page.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: People showcase retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   description: Number of businesses returned
 *                   example: 3
 *                 showcase:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       businessName:
 *                         type: string
 *                         description: Name of the business
 *                         example: "Ibro Tech Solutions"
 *                       businessId:
 *                         type: string
 *                         description: Unique identifier for the business
 *                         example: "biz_001"
 *                       images:
 *                         type: array
 *                         items:
 *                           type: string
 *                           format: uri
 *                         minItems: 1
 *                         maxItems: 3
 *                         description: Up to 3 image URLs from the business profile
 *                         example:
 *                           - "https://yourapp.com/uploads/ibro-laptop.jpg"
 *                           - "https://yourapp.com/uploads/ibro-office.jpg"
 *                           - "https://yourapp.com/uploads/ibro-team.jpg"
 *                     required:
 *                       - businessName
 *                       - businessId
 *                       - images
 *               required:
 *                 - success
 *                 - count
 *                 - showcase
 *             example:
 *               success: true
 *               count: 3
 *               showcase:
 *                 - businessName: "Ibro Tech Solutions"
 *                   businessId: "biz_001"
 *                   images:
 *                     - "https://yourapp.com/uploads/ibro-laptop.jpg"
 *                     - "https://yourapp.com/uploads/ibro-office.jpg"
 *                     - "https://yourapp.com/uploads/ibro-team.jpg"
 *                 - businessName: "Mama Put Kitchen"
 *                   businessId: "biz_002"
 *                   images:
 *                     - "https://yourapp.com/uploads/jollof.jpg"
 *                     - "https://yourapp.com/uploads/egusi.jpg"
 *                 - businessName: "Lekki Fashion Hub"
 *                   businessId: "biz_003"
 *                   images:
 *                     - "https://yourapp.com/uploads/dress1.jpg"
 *
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Unauthorized"
 *               error: "Access token is missing or invalid"
 *
 *       404:
 *         description: No businesses with images found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "No businesses with images found"
 *
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Server error"
 *               error: "Database connection failed"
 *
 * components:
 *   schemas:
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Error message"
 *         error:
 *           type: string
 *           nullable: true
 *           example: "Detailed error message"
 *       required:
 *         - success
 *         - message
 *
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *       description: Enter your JWT token in the format **Bearer &lt;token&gt;**
 */
router.get('/people', auth, getPersonalShowcase);

/**
 * @swagger
 * /api/showcase/business:
 *   get:
 *     summary: Get business showcase with images
 *     tags: [Showcase]
 *     description: Retrieves a list of businesses on the platform, each with their name, unique ID, and up to 3 images previously uploaded to their profile/page.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business showcase retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   description: Number of businesses returned
 *                   example: 3
 *                 showcase:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       businessName:
 *                         type: string
 *                         description: Name of the business
 *                         example: "Ibro Tech Solutions"
 *                       businessId:
 *                         type: string
 *                         description: Unique identifier for the business
 *                         example: "biz_001"
 *                       images:
 *                         type: array
 *                         items:
 *                           type: string
 *                           format: uri
 *                         minItems: 1
 *                         maxItems: 3
 *                         description: Up to 3 image URLs from the business profile
 *                         example:
 *                           - "https://yourapp.com/uploads/ibro-laptop.jpg"
 *                           - "https://yourapp.com/uploads/ibro-office.jpg"
 *                           - "https://yourapp.com/uploads/ibro-team.jpg"
 *                     required:
 *                       - businessName
 *                       - businessId
 *                       - images
 *               required:
 *                 - success
 *                 - count
 *                 - showcase
 *             example:
 *               success: true
 *               count: 3
 *               showcase:
 *                 - businessName: "Ibro Tech Solutions"
 *                   businessId: "biz_001"
 *                   images:
 *                     - "https://yourapp.com/uploads/ibro-laptop.jpg"
 *                     - "https://yourapp.com/uploads/ibro-office.jpg"
 *                     - "https://yourapp.com/uploads/ibro-team.jpg"
 *                 - businessName: "Mama Put Kitchen"
 *                   businessId: "biz_002"
 *                   images:
 *                     - "https://yourapp.com/uploads/jollof.jpg"
 *                     - "https://yourapp.com/uploads/egusi.jpg"
 *                 - businessName: "Lekki Fashion Hub"
 *                   businessId: "biz_003"
 *                   images:
 *                     - "https://yourapp.com/uploads/dress1.jpg"
 *
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Unauthorized"
 *               error: "Access token is missing or invalid"
 *
 *       404:
 *         description: No businesses with images found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "No businesses with images found"
 *
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Server error"
 *               error: "Database connection failed"
 *
 * components:
 *   schemas:
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Error message"
 *         error:
 *           type: string
 *           nullable: true
 *           example: "Detailed error message"
 *       required:
 *         - success
 *         - message
 *
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *       description: Enter your JWT token in the format **Bearer &lt;token&gt;**
 */
router.get('/business', auth, getBusinessShowcase);


/**
 * @swagger
 * /api/showcase/post/{postId}/like:
 *   post:
 *     summary: Like or unlike a showcase post
 *     description: Only allowed on **Personal** account posts. Business posts cannot be liked.
 *     tags: [Showcase]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the post to like/unlike
 *     responses:
 *       200:
 *         description: Like toggled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 isLiked:
 *                   type: boolean
 *                   example: true
 *                 likesCount:
 *                   type: integer
 *                   example: 42
 *       403:
 *         description: Cannot like business showcase posts
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Post not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/post/:postId/like', auth, likeShowcasePost);

/**
 * @swagger
 * /api/showcase/post/{postId}/comment:
 *   post:
 *     summary: Add a comment to a showcase post
 *     description: Only allowed on **Personal** account posts. Business posts cannot be commented on.
 *     tags: [Showcase]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *             properties:
 *               text:
 *                 type: string
 *                 minLength: 1
 *                 example: "This looks amazing! 🔥"
 *     responses:
 *       201:
 *         description: Comment added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 comment:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     user:
 *                       type: object
 *                       properties:
 *                         _id: { type: string }
 *                         username: { type: string }
 *                         profilePicture: { type: string }
 *                     text:
 *                       type: string
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       403:
 *         description: Cannot comment on business showcase posts
 *       400:
 *         description: Comment text is required
 */
router.post('/post/:postId/comment', auth, commentOnShowcasePost);

/**
 * @swagger
 * /api/showcase/post/{postId}/review:
 *   post:
 *     summary: Add a review to a showcase post
 *     description: Adds a review (rating 1-5 and optional text) to a showcase post. Works for both Business and Personal posts — business posts will surface reviews in the business feed.
 *     tags: [Showcase]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the post to review
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Rating value between 1 and 5
 *                 example: 5
 *               text:
 *                 type: string
 *                 description: Optional written review
 *                 example: "Loved the ambience and service"
 *     responses:
 *       201:
 *         description: Review added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 review:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     user:
 *                       type: string
 *                     text:
 *                       type: string
 *                     rating:
 *                       type: integer
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                 reviewsCount:
 *                   type: integer
 *       400:
 *         description: Bad request (missing/invalid rating or postId)
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Post not found
 */
router.post('/post/:postId/review', auth, reviewShowcasePost);

/**
 * @swagger
 * /api/showcase/post/{postId}/save:
 *   post:
 *     summary: Save or unsave a showcase post (Bookmark)
 *     description: Works for **both Business and Personal** posts. Toggles save state and updates saved count.
 *     tags: [Showcase]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Save state toggled
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 isSaved:
 *                   type: boolean
 *                   example: true
 *                 savedCount:
 *                   type: integer
 *                   example: 156
 *       404:
 *         description: Post not found
 */
router.post('/post/:postId/save', auth, saveShowcasePost);

/**
 * @swagger
 * /api/showcase/post/{postId}/send:
 *   post:
 *     summary: Share/Send a showcase post
 *     description: |
 *       Works for **both Business and Personal** posts.
 *       - Send privately via DM to another user (`toUserId`)
 *       - Or generate share links for external platforms (WhatsApp, Twitter, etc.)
 *     tags: [Showcase]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               toUserId:
 *                 type: string
 *                 description: User ID to send the post via DM (optional if platform is used)
 *               platform:
 *                 type: string
 *                 enum: [whatsapp, twitter, facebook, telegram]
 *                 description: Generate share link for external platform (optional)
 *             example:
 *               toUserId: "507f1f77bcf86cd799439011"
 *               # or
 *               platform: "whatsapp"
 *     responses:
 *       200:
 *         description: Post shared successfully
 *         content:
 *           application/json:
 *             oneOf:
 *               - description: Sent via DM
 *                 schema:
 *                   type: object
 *                   properties:
 *                     success: { type: boolean }
 *                     message: { type: string, example: "Sent to DM!" }
 *               - description: External share links
 *                 schema:
 *                   type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                     shareLinks:
 *                       type: object
 *                       properties:
 *                         whatsapp: { type: string }
 *                         twitter: { type: string }
 *                         facebook: { type: string }
 *                         telegram: { type: string }
 *       400:
 *         description: Must specify toUserId or platform
 *       404:
 *         description: Post not found
 */
router.post('/post/:postId/send', auth, sendShowcasePost);
router.post('/post/:postId/like', auth, likeShowcasePost);
router.post('/post/:postId/save', auth, saveShowcasePost);
router.post('/post/:postId/comment', auth, commentOnShowcasePost);


/**
 * @swagger
 * /api/showcase/search:
 *   get:
 *     summary: Search showcase posts by caption keyword
 *     description: |
 *       Search through all **Business** and **Personal** showcase posts that contain the given keyword in their caption.
 *       Returns posts with images only (same format as the main showcase feed).
 *       Perfect for the global search bar in your app.
 *     tags: [Showcase]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *           minLength: 2
 *         required: true
 *         description: Search keyword (case-insensitive). Must be at least 2 characters.
 *         example: coffee
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination (future-proof — currently returns up to 40 results)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 10
 *           maximum: 50
 *           default: 40
 *         description: Number of results per page (max 50)
 * 
 *     responses:
 *       200:
 *         description: Posts found matching the search query
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 18
 *                 message:
 *                   type: string
 *                   example: "Posts found"
 *                 showcase:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       userId:
 *                         type: string
 *                         example: "66f1a2b3c4d5e6f7g8h9i0j1"
 *                       username:
 *                         type: string
 *                         description: Business name (for Business accounts) or username
 *                         example: "SunsetCafe"
 *                       profilePicture:
 *                         type: string
 *                         nullable: true
 *                         example: "https://cdn.app.com/cafe.jpg"
 *                       accountType:
 *                         type: string
 *                         enum: [Personal, Business]
 *                       postId:
 *                         type: string
 *                       images:
 *                         type: array
 *                         items:
 *                           type: string
 *                         maxItems: 3
 *                         example: ["https://cdn.app.com/coffee1.jpg", "https://cdn.app.com/coffee2.jpg"]
 *                       caption:
 *                         type: string
 *                         example: "Morning coffee with ocean view"
 *                       likes:
 *                         type: integer
 *                         example: 342
 *                       commentCount:
 *                         type: integer
 *                         example: 28
 *                       saved:
 *                         type: integer
 *                         example: 89
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *       400:
 *         description: Invalid or too short search query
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
 *         description: No posts found matching the search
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
 *                   example: "No posts found matching your search."
 *       401:
 *         description: Unauthorized - JWT token missing or invalid
 */
router.get('/search', auth, searchShowcase);

/**
 * @swagger
 * /api/showcase/{postId}:
 *   get:
 *     summary: Get a single showcase post
 *     tags: [Showcase]
 *     security:
 *       - bearerAuth: []
 *     description: Retrieves a single showcase post by ID for both business and personal showcases. Returns detailed information about the post including images, comments with commenter details, likes, and saves.
 *     parameters:
 *       - name: postId
 *         in: path
 *         required: true
 *         description: The unique ID of the showcase post
 *         schema:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Showcase post retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 showcase:
 *                   type: object
 *                   properties:
 *                     postId:
 *                       type: string
 *                       description: Unique identifier for the showcase post
 *                       example: "507f1f77bcf86cd799439011"
 *                     userId:
 *                       type: string
 *                       description: ID of the user who created the post
 *                       example: "507f1f77bcf86cd799439012"
 *                     username:
 *                       type: string
 *                       description: Username of the post creator
 *                       example: "john_doe"
 *                     userProfilePicture:
 *                       type: string
 *                       nullable: true
 *                       description: Profile picture URL of the post creator
 *                       example: "https://example.com/avatar.jpg"
 *                     businessName:
 *                       type: string
 *                       description: Business name (for business accounts) or username (for personal accounts)
 *                       example: "John's Photography Studio"
 *                     accountType:
 *                       type: string
 *                       enum: [Personal, Business]
 *                       description: Type of account that created the post
 *                       example: "Business"
 *                     images:
 *                       type: array
 *                       items:
 *                         type: string
 *                         format: uri
 *                       description: Array of image URLs in the showcase post
 *                       example:
 *                         - "https://example.com/image1.jpg"
 *                         - "https://example.com/image2.jpg"
 *                     caption:
 *                       type: string
 *                       description: Post caption text
 *                       example: "Check out my latest work!"
 *                     likes:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: Array of user IDs who liked the post
 *                       example: ["507f1f77bcf86cd799439013", "507f1f77bcf86cd799439014"]
 *                     likesCount:
 *                       type: integer
 *                       description: Total number of likes
 *                       example: 42
 *                     comments:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "507f1f77bcf86cd799439015"
 *                           text:
 *                             type: string
 *                             example: "Great work!"
 *                           userId:
 *                             type: string
 *                             example: "507f1f77bcf86cd799439016"
 *                           username:
 *                             type: string
 *                             example: "jane_doe"
 *                           userProfilePicture:
 *                             type: string
 *                             nullable: true
 *                             example: "https://example.com/jane-avatar.jpg"
 *                           rating:
 *                             type: integer
 *                             nullable: true
 *                             description: Rating given in the comment (if any)
 *                             example: 5
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                             example: "2025-12-20T10:30:00.000Z"
 *                     commentCount:
 *                       type: integer
 *                       description: Total number of comments
 *                       example: 8
 *                     savedBy:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: Array of user IDs who saved the post
 *                       example: ["507f1f77bcf86cd799439017"]
 *                     savedCount:
 *                       type: integer
 *                       description: Total number of saves
 *                       example: 12
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-12-15T14:45:00.000Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-12-20T10:30:00.000Z"
 *       400:
 *         description: Invalid post ID format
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
 *                   example: "Invalid post ID"
 *       404:
 *         description: Showcase post not found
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
 *                   example: "Showcase post not found"
 *       500:
 *         description: Server error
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
 *                   example: "Server error"
 */
router.get('/:postId', auth, getSingleShowcase);

module.exports = router;
const express = require('express');
const businessController = require('../controllers/business.controller.js');
const authMiddleware = require('../middlewares/auth.js');

const router = express.Router();

/**
 * @swagger
 * /api/business/count:
 *   get:
 *     summary: Get total number of live businesses (with viral growth)
 *     tags: [Business Count]
 *     description: >
 *       Public endpoint used on the homepage and marketing pages.
 *       Returns the total count of live businesses = 
 *       **(Real Businesses + Real Places + Delayed Growth Boost)**.
 *       
 *       Every time a new business is created, **+5** is automatically added 
 *       to this number **exactly 24 hours later** — creating smooth, organic growth 
 *       (e.g., 27,090 → 27,095 → 27,100 → ...).
 *       
 *       No authentication required.
 *     responses:
 *       200:
 *         description: Successfully returned the current total business count
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalBusinesses:
 *                   type: integer
 *                   example: 27090
 *                   description: The public-facing total (includes real + delayed fake growth)
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *                   example: "2025-04-05T14:30:22.123Z"
 *                   description: When this count was last calculated
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Failed to fetch stats"
 */
router.get('/count', businessController.getBusinessCount);

/**
 * @swagger
 * /api/business/add-business:
 *   post:
 *     summary: Add a new business profile
 *     tags: [Business]
 *     description: Allows an authenticated business user to create a new business profile. The user must be logged in with a business account type.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         description: Bearer token for authentication
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AddBusinessRequest'
 *     responses:
 *       201:
 *         description: Business profile created successfully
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
 *                   example: "Business added"
 *                 profileUrl:
 *                   type: string
 *                   example: "/business-profile/12345"
 *       400:
 *         description: Bad request (e.g., invalid user, existing business, or invalid input)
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
router.post('/add-business', authMiddleware, businessController.addBusiness)


/**
 * @swagger
 * /api/business/verify:
 *   post:
 *     summary: Verify a business
 *     tags: [Business]
 *     description: Sets the `isBusinessVerified` field to true for a specified business, ensuring the authenticated user is the owner. The user must be logged in with a business account type.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         description: Bearer token for authentication
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/VerifyBusinessRequest'
 *     responses:
 *       200:
 *         description: Business verified successfully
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
 *                   example: "Business verified successfully."
 *                 business:
 *                   type: object
 *                   properties:
 *                     businessId:
 *                       type: string
 *                       example: "68e8cf164e3939b9b794af90"
 *                     businessName:
 *                       type: string
 *                       example: "Rits Grills"
 *                     isBusinessVerified:
 *                       type: boolean
 *                       example: true
 *       400:
 *         description: Bad request (e.g., invalid business ID, business already verified, or missing input)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Unauthorized (e.g., user not authenticated or invalid token)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Business not found or user is not the owner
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
 *     VerifyBusinessRequest:
 *       type: object
 *       required:
 *         - businessId
 *       properties:
 *         businessId:
 *           type: string
 *           description: The ID of the business to verify
 *           example: "68e8cf164e3939b9b794af90"
 *         proofOfIdentity:
 *           type: string
 *           description: URL of the proof of identity document/image
 *           example: ""
 *         proofOfOwnership:
 *           type: string
 *           description: URL of the proof of ownership document/image
 *           example: ""
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Error message"
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */
router.post('/verify', authMiddleware, businessController.verifyBusiness);


/**
 * @swagger
 * /api/business/search:
 *   get:
 *     summary: Search for businesses by name, description, category, or tags
 *     description: Searches for existing businesses based on a query string matching businessName, description, category, or tags (case-insensitive). Returns up to 20 latest businesses. This is a public endpoint and does not require authentication. The 'query' parameter is required.
 *     tags: [Business]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         required: true
 *         description: The search query to match against business name, description, category, or tags (e.g., 'Hotel', 'Nightlife', 'Karaoke')
 *         example: Hotel
 *     responses:
 *       200:
 *         description: Businesses found successfully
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
 *                   example: Businesses found
 *                 count:
 *                   type: integer
 *                   example: 5
 *                 businesses:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/BusinessResponse'
 *       400:
 *         description: Bad request (e.g., missing query parameter)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No businesses found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/search', businessController.searchBusinesses);

/**
 * @swagger
 * /api/business/profile/{id}:
 *   get:
 *     summary: Get business profile (increments view count)
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Business profile
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       400:
 *         description: Invalid business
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
 */
router.get('/profile/:id', authMiddleware, businessController.getBusinessProfile);

/**
 * @swagger
 * /api/business/my-profile:
 *   get:
 *     summary: Get own business profile
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business profile
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/my-profile', authMiddleware, businessController.getMyBusinessProfile);

/**
 * @swagger
 * /api/business/{businessId}:
 *   delete:
 *     summary: Delete the authenticated user's business profile
 *     tags: [Business]
 *     description: Permanently deletes the authenticated user's business profile and associated business data. The user must be authenticated and must own the business profile.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         description: Bearer token for authentication
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Business deleted successfully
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
 *                   example: "Business deleted"
 *       401:
 *         description: Unauthorized - invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - user not allowed to delete this business
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Business not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/:businessId', authMiddleware, businessController.deleteBusiness);

/**
 * @swagger
 * /api/business/update:
 *   put:
 *     summary: Update business profile
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BusinessUpdateRequest'
 *     responses:
 *       200:
 *         description: Profile updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Bad request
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
 */
router.put('/update', authMiddleware, businessController.updateBusinessProfile);


/**
 * @swagger
 * /api/business/add-tip/{businessId}:
 *   post:
 *     summary: Add a quick tip for a business
 *     description: Allows authenticated users to drop opinions or thoughts about a business they bought from.
 *     tags: [Business]
 *     parameters:
 *       - in: path
 *         name: businessId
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
 *               tipText:
 *                 type: string
 *     responses:
 *       201:
 *         description: Tip added successfully.
 *       500:
 *         description: Error adding tip.
 *     security:
 *       - bearerAuth: []
 */
router.post('/add-tip/:businessId', authMiddleware, businessController.addTip);

/**
 * @swagger
 * /api/business/tips/{businessId}:
 *   get:
 *     summary: Get quick tips for a business
 *     description: Retrieves all quick tips/opinions for a specific business, including upvoters.
 *     tags: [Business]
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tips retrieved successfully.
 *       500:
 *         description: Error fetching tips.
 *     security:
 *       - bearerAuth: []
 */
router.get('/tips/:businessId', authMiddleware, businessController.getTips);


/**
 * @swagger
 * /api/business/upvote-tip/{tipId}:
 *   post:
 *     summary: Upvote a quick tip
 *     description: Allows authenticated users to upvote a tip, preventing duplicate upvotes.
 *     tags: [Business]
 *     parameters:
 *       - in: path
 *         name: tipId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tip upvoted successfully.
 *       400:
 *         description: User has already upvoted this tip.
 *       404:
 *         description: Tip not found.
 *       500:
 *         description: Error upvoting tip.
 *     security:
 *       - bearerAuth: []
 */
router.post('/upvote-tip/:tipId', authMiddleware, businessController.upvoteTip);

/**
 * @swagger
 * /api/business/follow/{businessId}:
 *   post:
 *     summary: Follow a business
 *     tags: [Business]
 *     description: Allows an authenticated user to follow/unfollow a business profile. Updates followers count and emits real-time notifications via Socket.IO.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         description: Bearer token for authentication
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
 *               - businessId
 *             properties:
 *               businessId:
 *                 type: string
 *                 description: The ID of the business to follow
 *                 example: "68e8cf164e3939b9b794af90"
 *     responses:
 *       200:
 *         description: Business followed successfully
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
 *                   example: "Successfully followed business."
 *                 business:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "68e8cf164e3939b9b794af90"
 *                     businessName:
 *                       type: string
 *                       example: "Rits Grills & Pasta"
 *                     followersCount:
 *                       type: integer
 *                       example: 38
 *                     isFollowing:
 *                       type: boolean
 *                       example: true
 *       400:
 *         description: Bad request (e.g., invalid or missing business ID, already following)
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
 *       404:
 *         description: Business not found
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
 */
router.post('/follow/:businessId', authMiddleware, businessController.toggleFollowBusiness);


/**
 * @swagger
 * /api/business/{businessId}/followers:
 *   get:
 *     summary: Get business followers count
 *     tags: [Business]
 *     description: Retrieves the followers count and following status for a business profile.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         description: Bearer token for authentication
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           description: The ID of the business
 *           example: "68e8cf164e3939b9b794af90"
 *     responses:
 *       200:
 *         description: Followers count retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 followersCount:
 *                   type: integer
 *                   example: 37
 *                 isFollowing:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Bad request (invalid business ID)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Access denied
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Business not found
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
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *           example: "Error message"
 */
router.get('/:businessId/followers', authMiddleware, businessController.getBusinessFollowersCount);



module.exports = router;




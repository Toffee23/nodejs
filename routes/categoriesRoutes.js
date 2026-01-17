const express = require('express');
const router = express.Router();
const categoriesController = require('../controllers/categoriesController.js');

/**
 * @swagger
 * /api/categories/select:
 *   post:
 *     summary: Select categories and tags based on account type (pre-login)
 *     tags: [Categories]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, accountType]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: markzuck@gmail.com
 *               accountType:
 *                 type: string
 *                 enum: [Personal, Business]
 *                 example: Business
 *               categories:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     category:
 *                       type: string
 *                       example: 'Nightlife & Hotspots'
 *                     tags:
 *                       type: string
 *                       example: 'Lounge, Club, Bar'
 *     responses:
 *       200:
 *         description: Interests selected
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     email:
 *                       type: string
 *                     username:
 *                       type: string
 *                     phoneNumber:
 *                       type: string
 *                     accountType:
 *                       type: string
 *                     categories:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           category:
 *                             type: string
 *                           tags:
 *                             type: string
 *                     tags:
 *                       type: array
 *                       items:
 *                         type: string
 *                     isEmailVerified:
 *                       type: boolean
 *                     isActive:
 *                       type: boolean
 *                     lastLoginAt:
 *                       type: string
 *                       format: date-time
 *                     profileCompleteness:
 *                       type: number
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 */
router.post('/',  categoriesController.getAllCategories);

/**
 * @swagger
 * /api/categories/personal:
 *   get:
 *     summary: Fetch all tags from PERSONAL_TAGS
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: All personal tags
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 tags:
 *                   type: array
 *                   items: { type: 'string' }
 *                 example: ["Trending Food Spots", "Drinks & Nightlife"]
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/personal',  categoriesController.getRandomSubcategories);

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: Fetch all categories and their tags from BUSINESS_CATEGORIES
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: All business categories and tags
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 categories:
 *                   type: object
 *                   additionalProperties: { type: 'string' }
 *                 example: {
 *                   "Nightlife & Hotspots": "Lounge, Club, Bar, Franchise consulting, DJ Nights",
 *                   "Food & Dining": "Restaurant, Quick Bites, Fine Dining, Local Dishes"
 *                 }
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', categoriesController.getAllCategories);

/**
 * @swagger
 * /api/categories/curated-for-you:
 *   get:
 *     summary: Fetch data for curated for you section
 *     tags: [Curated]
 *     responses:
 *       200:
 *         description: All curated for you data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 tags:
 *                   type: array
 *                   items: { type: 'string' }
 *                 example: ["Trending Food Spots", "Drinks & Nightlife"]
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/curated-for-you', categoriesController.getCuratedForYouData);

// router.get('/', categoriesController.getAllCategories);
// router.get('/personal-tags', categoriesController.getRandomSubcategories);

module.exports = router;
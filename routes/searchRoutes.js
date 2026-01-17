const express = require("express");
const { getModels, searchPlaces, getBusinesses } =  require("../controllers/search.controller.js");

const router = express.Router();

// ✅ Route to list available Gemini models
// router.get("/models", getModels);

// 🔍 Route for search endpoint
/**
 * @swagger
 * /api/search:
 *   get:
 *     summary: Search for local businesses
 *     description: Search for businesses based on a query parameter, returning details like name, rating, pricing, and AI-generated summaries.
 *     tags: [Search]
 *     parameters:
 *       - name: q
 *         in: query
 *         description: The search query (e.g., "restaurants in Lagos")
 *         required: true
 *         schema:
 *           type: string
 *           example: "restaurants in Lagos"
 *     responses:
 *       200:
 *         description: Successful response with search results.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 query:
 *                   type: string
 *                 aiOverview:
 *                   type: string
 *                 priceRange:
 *                   type: string
 *                 reviewSummary:
 *                   type: string
 *                 vendorCards:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 *                       rating:
 *                         type: string
 *                       pricing:
 *                         type: string
 *                       priceRange:
 *                         type: string
 *                       location:
 *                         type: string
 *                       highlights:
 *                         type: array
 *                         items:
 *                           type: string
 *                       reviews:
 *                         type: array
 *                         items:
 *                           type: string
 *       400:
 *         description: Bad request if query is missing.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       404:
 *         description: No matching businesses found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                 details:
 *                   type: string
 */
router.get("/search", getBusinesses);

module.exports = router;
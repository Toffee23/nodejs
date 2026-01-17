const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController.js');
const authMiddleware = require('../middlewares/auth.js'); // Adjust path

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get user's notifications
 *     description: Retrieve all notifications for the authenticated user, sorted by creation date in descending order. Populates follower username and business name.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved notifications
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 notifications:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "60d5f8b1e9b7f2a8e4f7e4b2"
 *                       recipient:
 *                         type: string
 *                         example: "60d5f8b1e9b7f2a8e4f7e4b1"
 *                       type:
 *                         type: string
 *                         example: "new_follower"
 *                       message:
 *                         type: string
 *                         example: "markzuck has followed your business Grills Foood."
 *                       businessId:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "68e8cf164e3939b9b794af90"
 *                           businessName:
 *                             type: string
 *                             example: "Grills Foood"
 *                       followerId:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "60d5f8b1e9b7f2a8e4f7e4b3"
 *                           username:
 *                             type: string
 *                             example: "markzuck"
 *                       isRead:
 *                         type: boolean
 *                         example: false
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2025-10-12T02:00:00Z"
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2025-10-12T02:00:00Z"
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
 *                   example: "Internal server error"
 *
 * /api/notifications/{notificationId}/read:
 *   put:
 *     summary: Mark a notification as read
 *     description: Updates the isRead status of a specific notification for the authenticated user.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: notificationId
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the notification to mark as read
 *         example: "60d5f8b1e9b7f2a8e4f7e4b2"
 *     responses:
 *       200:
 *         description: Notification successfully marked as read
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
 *                   example: "Notification marked as read."
 *                 notification:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "60d5f8b1e9b7f2a8e4f7e4b2"
 *                     recipient:
 *                       type: string
 *                       example: "60d5f8b1e9b7f2a8e4f7e4b1"
 *                     type:
 *                       type: string
 *                       example: "new_follower"
 *                     message:
 *                       type: string
 *                       example: "markzuck has followed your business Grills Foood."
 *                     businessId:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "68e8cf164e3939b9b794af90"
 *                         businessName:
 *                           type: string
 *                           example: "Grills Foood"
 *                     followerId:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           example: "60d5f8b1e9b7f2a8e4f7e4b3"
 *                         username:
 *                           type: string
 *                           example: "markzuck"
 *                     isRead:
 *                       type: boolean
 *                       example: true
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-10-12T02:00:00Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-10-12T02:01:00Z"
 *       400:
 *         description: Invalid notification ID format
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
 *                   example: "Invalid notification ID format."
 *       403:
 *         description: Access denied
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
 *                   example: "Access denied."
 *       404:
 *         description: Notification not found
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
 *                   example: "Notification not found."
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
 *                   example: "Internal server error"
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

router.get('/', authMiddleware, notificationController.getNotifications);

/**
 * @swagger
 * /api/notifications/{notificationId}/read:
 *   put:
 *     summary: Mark a notification as read
 *     description: Marks a specific notification as read. Only the recipient can perform this action.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: notificationId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the notification to mark as read
 *     requestBody:
 *       description: No body required
 *       required: false
 *     responses:
 *       200:
 *         description: Notification successfully marked as read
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
 *                   example: "Notification marked as read."
 *                 notification:
 *                   $ref: '#/components/schemas/NotificationResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         description: Access denied (user is not the recipient)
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
 *                   example: "Access denied."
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
 *
 *     NotificationResponse:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "507f1f77bcf86cd799439011"
 *         recipient:
 *           type: string
 *           description: User ID of the notification recipient
 *           example: "507f1f77bcf86cd799439012"
 *         type:
 *           type: string
 *           enum: [review_like, review_comment, follow, mention]
 *           example: "review_comment"
 *         message:
 *           type: string
 *           example: "john_doe commented on your review: Great point..."
 *         relatedId:
 *           type: string
 *           nullable: true
 *           example: "507f1f77bcf86cd799439013"
 *         senderId:
 *           type: string
 *           nullable: true
 *           example: "507f1f77bcf86cd799439014"
 *         isRead:
 *           type: boolean
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: "2025-11-16T15:48:00.000Z"
 *       required:
 *         - _id
 *         - recipient
 *         - type
 *         - message
 *         - isRead
 *         - createdAt
 *
 *   responses:
 *     BadRequest:
 *       description: Invalid request (e.g. missing fields or invalid ID)
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               success:
 *                 type: boolean
 *                 example: false
 *               message:
 *                 type: string
 *                 example: "Invalid notification ID format."
 *
 *     Unauthorized:
 *       description: Authentication required
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               success:
 *                 type: boolean
 *                 example: false
 *               message:
 *                 type: string
 *                 example: "Access token is missing or invalid."
 *
 *     NotFound:
 *       description: Resource not found
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               success:
 *                 type: boolean
 *                 example: false
 *               message:
 *                 type: string
 *                 example: "Notification not found."
 *
 *     ServerError:
 *       description: Internal server error
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               success:
 *                 type: boolean
 *                 example: false
 *               message:
 *                 type: string
 *                 example: "Internal server error."
 *
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */
router.put('/:notificationId/read', authMiddleware, notificationController.markAsRead);

// DEV-only: debug endpoint to fetch notifications for any recipient id (skip auth checks beyond middleware),
// useful when debugging that notifications are being created in DB. Remove or restrict before production.
if (process.env.NODE_ENV !== 'production') {
	const Notification = require('../models/notificationModel.js');
	const mongoose = require('mongoose');

	router.get('/debug/by-recipient/:recipientId', async (req, res) => {
		const { recipientId } = req.params;
		if (!recipientId) return res.status(400).json({ success: false, message: 'recipientId required' });

		let recipient = recipientId;
		if (mongoose.Types.ObjectId.isValid(recipientId)) recipient = mongoose.Types.ObjectId(recipientId);

		try {
			const docs = await Notification.find({ recipient }).sort({ createdAt: -1 }).lean();
			return res.status(200).json({ success: true, count: docs.length, notifications: docs });
		} catch (err) {
			console.error('debug notifications fetch error:', err);
			return res.status(500).json({ success: false, message: err.message });
		}
	});
}

module.exports = router;
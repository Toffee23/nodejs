// routes/messageRoutes.js
const express = require('express');
const router = express.Router();

// Make sure your controller uses: export const updateMessage = ... (not exports.updateMessage =)
// OR if using module.exports = { updateMessage, ... }, then require it properly
const {
  sendMessage,
  getMessageHistory,
  updateMessage,
  deleteMessage,
  getChatList
} = require('../controllers/messageController');

const auth = require('../middlewares/auth.js');

/**
 * @swagger
 * /api/messages/send:
 *   post:
 *     summary: Send a new message
 *     description: Sends a text, image, or file message to another user. Delivered in real-time via Socket.IO.
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SendMessageRequest'
 *     responses:
 *       201:
 *         description: Message sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Message sent successfully" }
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       $ref: '#/components/schemas/MessageResponse'
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/send', auth, sendMessage);

/**
 * @swagger
 * /api/messages/{userId}:
 *   get:
 *     summary: Get chat history with a user
 *     description: Retrieves paginated chat history. Automatically marks unread messages as read.
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         schema: { type: string }
 *         description: ID of the other user
 *       - name: page
 *         in: query
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - name: limit
 *         in: query
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 30 }
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 data:
 *                   type: object
 *                   properties:
 *                     messages:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/MessageResponse'
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page: { type: integer }
 *                         limit: { type: integer }
 *                         hasMore: { type: boolean }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       500: { $ref: '#/components/responses/ServerError' }
 */

/**
 * @swagger
 * /api/messages/chats:
 *   get:
 *     summary: Get user's chat list (conversations)
 *     description: |
 *       Returns a list of all users the authenticated user has exchanged messages with.
 *       Each conversation shows the other user's info + the **latest message** (with timeframe, seen status, and ownership).
 *       Sorted by most recent message first.
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 * 
 *     responses:
 *       200:
 *         description: Successfully retrieved chat list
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
 *                   example: 12
 *                 data:
 *                   type: object
 *                   properties:
 *                     chats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             description: The other user's ID
 *                             example: "66f1a2b3c4d5e6f7g8h9i0j1"
 *                           username:
 *                             type: string
 *                             example: "alex_traveler"
 *                           userProfilePicture:
 *                             type: string
 *                             nullable: true
 *                             example: "https://cdn.app.com/alex.jpg"
 *                           online:
 *                             type: boolean
 *                             example: true
 *                           lastSeen:
 *                             type: string
 *                             format: date-time
 *                             nullable: true
 *                             example: "2025-11-26T10:15:30.000Z"
 *                           lastMessage:
 *                             type: object
 *                             properties:
 *                               text:
 *                                 type: string
 *                                 example: "Yeah! See you at 7?"
 *                               imageUrl:
 *                                 type: string
 *                                 nullable: true
 *                                 example: "https://cdn.app.com/chat-img-123.jpg"
 *                               type:
 *                                 type: string
 *                                 enum: [text, image, file]
 *                                 example: "text"
 *                               createdAt:
 *                                 type: string
 *                                 format: date-time
 *                               timeframe:
 *                                 type: string
 *                                 description: Human-readable time ago
 *                                 example: "2 minutes ago"
 *                               isOwn:
 *                                 type: boolean
 *                                 description: Whether the last message was sent by the current user
 *                                 example: false
 *                               seen:
 *                                 type: boolean
 *                                 description: Whether the last message has been seen
 *                                 example: true
 *       400:
 *         description: Invalid user ID format in token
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
 *                   example: "Invalid User ID format."
 *       401:
 *         description: Unauthorized - no valid token or user ID missing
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
 *                   example: "Unauthorized: No user ID found in token."
 *       500:
 *         description: Server error
 */
router.get('/chats', auth, getChatList);

router.get('/:userId', auth, getMessageHistory);

/**
 * @swagger
 * /api/messages/{messageId}:
 *   patch:
 *     summary: Edit a sent message
 *     description: "Allows the sender to edit the text of their message. Real-time update via Socket.IO."
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: messageId
 *         in: path
 *         required: true
 *         schema: { type: string }
 *         example: 64f8a1b2c3d4e5f678901234
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [newText]
 *             properties:
 *               newText:
 *                 type: string
 *                 minLength: 1
 *                 example: "Actually, let's meet at 8 PM!"
 *     responses:
 *       200:
 *         description: Message updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean, example: true }
 *                 message: { type: string, example: "Message updated successfully." }
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       $ref: '#/components/schemas/MessageResponse'
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403:
 *         description: Forbidden — not the sender
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       500: { $ref: '#/components/responses/ServerError' }
 */
router.patch('/:messageId', auth, updateMessage);

/**
 * @swagger
 * /api/messages/{messageId}:
 *   delete:
 *     summary: Delete a sent message (soft delete)
 *     description: "Soft deletes a message — only the sender can do this. Real-time deletion broadcast via Socket.IO."
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: messageId
 *         in: path
 *         required: true
 *         schema: { type: string }
 *         example: 64f8a1b2c3d4e5f678901234
 *     responses:
 *       204:
 *         description: Message deleted successfully
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403:
 *         description: Forbidden — not the sender
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       500: { $ref: '#/components/responses/ServerError' }
 */
router.delete('/:messageId', auth, deleteMessage);



module.exports = router;
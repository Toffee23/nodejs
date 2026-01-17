const express = require('express');
const auth = require('../middlewares/auth.js');
const {
    getProfile,
    updateProfile,
    createPost,
    updatePost,
    deletePost,
    followAndUnfollowUser,
    getUserPosts,
    getSavedPosts,
    savePost,
    getUserFavorites,
    getUserFollowersCount,
    savePersonalTags,
    getPersonalTags
} = require('../controllers/userController.js');
const multer = require('multer');
const path = require('path');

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
 * /api/user/profile/{userId}:
 *   get:
 *     summary: Get user profile with counts
 *     description: |
 *       Returns full user profile including:
 *       - `username`, `fullname`, `bio`, `userProfilePicture`
 *       - **Posts Count**, **Followers Count**, **Following Count**
 *       - Posts with images, caption, tagged users (usernames)
 *       Public access allowed.
 *     tags: [Users]
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to fetch (or use own via auth)
 *     responses:
 *       200:
 *         description: User profile with counts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     username:
 *                       type: string
 *                       example: "joel_achi"
 *                     fullname:
 *                       type: string
 *                       example: "Joel Achi"
 *                     bio:
 *                       type: string
 *                       example: "I love traveling and reading"
 *                     userProfilePicture:
 *                       type: string
 *                       format: uri
 *                       example: "https://res.cloudinary.com/demo/image/upload/profile.jpg"
 *                     postsCount:
 *                       type: integer
 *                       example: 37
 *                     followersCount:
 *                       type: integer
 *                       example: 7000
 *                     followingCount:
 *                       type: integer
 *                       example: 2300
 *                     posts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           images:
 *                             type: array
 *                             items:
 *                               type: string
 *                               format: uri
 *                           caption:
 *                             type: string
 *                           taggedUsers:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 _id:
 *                                   type: string
 *                                 username:
 *                                   type: string
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/profile/:id', getProfile);

router.get('/profile', auth, getProfile);

/**
 * @swagger
 * /api/user/profile:
 *   patch:
 *     summary: Edit user profile (with profile picture)
 *     description: |
 *       Updates the authenticated user's:
 *       - `username`
 *       - `fullname`
 *       - `bio`
 *       - profileLinks
 *       - `userProfilePicture` (via base64-encoded string uploaded to Cloudinary, optional)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 example: "new_username"
 *               fullname:
 *                 type: string
 *                 example: "New Full Name"
 *               bio:
 *                 type: string
 *                 example: "Updated bio here."
 *               profileLinks: 
 *                  type: array
 *                  items: string
 *                  example: ["https://www.twitter.com/markzuck", "https://www.facebook/com/markzuck", "https://wa.me/0803333333"]    
 *               image:
 *                 type: string
 *                 format: byte
 *                 description: Base64-encoded image data (jpeg, jpg, png, gif; optional)
 *                 example: ""
 *     responses:
 *       200:
 *         description: Profile updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 user:
 *                   type: object
 *                   properties:
 *                     username:
 *                       type: string
 *                     fullname:
 *                       type: string
 *                     bio:
 *                       type: string,
 *                     profileLinks: 
 *                         type: array
 *                         items:
 *                           type: string
 *                     userProfilePicture:
 *                       type: string
 *                       format: uri
 *       400:
 *         description: Invalid input
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.patch('/profile', auth, upload.single('image'), updateProfile);


/**
 * @swagger
 * /api/user/{userId}/followers:
 *   get:
 *     summary: Get a user's followers count
 *     tags: [Users]
 *     security:
 *        - bearerAuth: []
 *     description: Returns the number of followers for the specified user. Public endpoint.
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: The ID of the user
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
 *                   example: 7000
 *       400:
 *         description: Invalid user ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: User not found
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
router.get('/:userId/followers', auth, getUserFollowersCount);


/**
 * @swagger
 * /api/user/posts:
 *   post:
 *     summary: Create a new post
 *     description: |
 *       Creates a post with base64-encoded images (uploaded to Cloudinary), caption, and tagged users.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               caption:
 *                 type: string
 *                 example: "Great day!"
 *               taggedUsernames:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["alice", "bob"]
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: byte
 *                 description: Base64-encoded images (data URL format, e.g. data:image/jpeg;base64,...)
 *                 example: [""]
 *     responses:
 *       201:
 *         description: Post created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 post:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     images:
 *                       type: array
 *                       items:
 *                         type: string
 *                         format: uri
 *                     caption:
 *                       type: string
 *                     taggedUsers:
 *                       type: array
 *                       items:
 *                         type: string
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 */
router.post('/posts', auth, upload.array('images', 10), createPost);

/**
 * @swagger
 * /api/user/follow/{id}:
 *   post:
 *     summary: Follow or unfollow a user
 *     description: Toggles follow status. Updates both `followers` and `following` arrays.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the user to follow/unfollow
 *     responses:
 *       200:
 *         description: Follow status updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 following:
 *                   type: boolean
 *                   example: true  # true = now following, false = unfollowed
 *       400:
 *         description: Cannot follow self
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/follow/:id', auth, followAndUnfollowUser);


/**
 * @swagger
 * /api/user/posts:
 *   get:
 *     summary: Retrieve the current authenticated user's posts
 *     description: Fetches the list of posts associated with the authenticated user. Requires authentication.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []  # Assuming JWT or similar bearer token authentication
 *     responses:
 *       200:
 *         description: Successfully retrieved posts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 posts:
 *                   type: array
 *                   items:
 *                     type: object  # Adjust based on your Post schema/structure
 *       401:
 *         description: Unauthorized - Authentication required
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.get('/posts', auth, getUserPosts);


/**
 * @swagger
 * /api/user/posts/{postId}:
 *   patch:
 *     summary: Update a post
 *     description: |
 *       Updates caption, images (base64), and/or tagged users. All fields are optional.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: The post ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               caption:
 *                 type: string
 *                 example: "Updated caption!"
 *               taggedUsernames:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["charlie"]
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: byte
 *                 description: New base64 images to replace old ones
 *                 example: [""]
 *     responses:
 *       200:
 *         description: Post updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 post:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     images:
 *                       type: array
 *                       items:
 *                         type: string
 *                         format: uri
 *                     caption:
 *                       type: string
 *                     taggedUsers:
 *                       type: array
 *                       items:
 *                         type: string
 *       404:
 *         description: Post not found
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.patch('/user/posts/:postId', auth, updatePost);

/**
 * @swagger
 * /api/user/posts/{postId}:
 *   delete:
 *     summary: Delete a post
 *     description: Deletes a post by ID if it belongs to the authenticated user.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *         description: The post ID
 *     responses:
 *       200:
 *         description: Post deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                   example: "Post deleted successfully"
 *       404:
 *         description: Post not found
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.delete('/user/posts/:postId', auth, deletePost);


/**
 * @swagger
 * /api/user/posts/:postId/save:
 *   post:
 *     summary: Save a post (embedded in user)
 *     description: >
 *       Increments the `saved` count of a post that is embedded in a user's `posts` array.
 *       Each user can save a post **only once**. Uses MongoDB's positional `$` operator for atomic updates.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               postId:
 *                 type: string
 *                 description: The `_id` of the **embedded post** (sub-document) to save
 *                 example: "507f1f77bcf86cd799439011"
 *     responses:
 *       200:
 *         description: Post saved successfully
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
 *                   example: "Post saved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     postId:
 *                       type: string
 *                       example: "507f1f77bcf86cd799439011"
 *                     saved:
 *                       type: integer
 *                       description: Updated saved count
 *                       example: 1
 *       400:
 *         description: Invalid request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               missingPostId:
 *                 summary: Missing postId
 *                 value:
 *                   success: false
 *                   message: "postId is required"
 *               alreadySaved:
 *                 summary: Already saved
 *                 value:
 *                   success: false
 *                   message: "You have already saved this post"
 *       404:
 *         description: Post not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Post not found"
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
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Server error"
 *               error: "Database update failed"
 *
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 *       description: Enter your JWT token in the format **Bearer &lt;token&gt;**
 *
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
 *           example: "Detailed error"
 *       required:
 *         - success
 *         - message
 */
router.post('/posts/:postId/save', auth, savePost);

/**
 * @swagger
 * /api/user/favorites:
 *   get:
 *     summary: Get all places the user has liked (Favorites tab)
 *     description: Returns list of places the authenticated user has liked/favorited.
 *     tags: [Favorites & Likes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of favorite places
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   placeId:
 *                     type: string
 *                     example: "ChIJJ5..."
 *                   name:
 *                     type: string
 *                     example: "Rits Grills & Pasta"
 *                   profilePicture:
 *                     type: string
 *                     format: uri
 *                     example: "https://storage.googleapis.com/..."
 *                   category:
 *                     type: string
 *                     example: "Food & Dining"
 *                   rating:
 *                     type: number
 *                     example: 4.4
 *                   formattedAddress:
 *                     type: string
 *                     example: "Airport Junction, Iyana-Ipaja"
 *                   likesCount:
 *                     type: integer
 *                     example: 89
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/ServerError'
*/
router.get('/favorites', auth, getUserFavorites);

/**
 * @swagger
 * /api/user/saved-posts:
 *   get:
 *     summary: Get posts saved by the authenticated user
 *     description: Returns posts that the authenticated user has saved/bookmarked. Supports pagination via `page` and `limit` query parameters.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           maximum: 50
 *         description: Items per page
 *     responses:
 *       200:
 *         description: List of saved posts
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
 *                   example: 3
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       ownerId:
 *                         type: string
 *                       ownerUsername:
 *                         type: string
 *                       ownerProfilePicture:
 *                         type: string
 *                         nullable: true
 *                       images:
 *                         type: array
 *                         items:
 *                           type: string
 *                           format: uri
 *                       caption:
 *                         type: string
 *                       likes:
 *                         type: integer
 *                       saved:
 *                         type: integer
 *                       commentsCount:
 *                         type: integer
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/saved-posts', auth, getSavedPosts);

/**
 * @swagger
 * /api/user/save-tags:
 *   post:
 *     summary: Save personal tags for the authenticated user
 *     description: >
 *       Updates or sets the user's personal tags. Overwrites any previously saved tags with the new array provided.
 *       Tags are stored directly on the user document (e.g., in a `personalTags` array field).
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of personal tags to save
 *                 example: ["vegan", "outdoor", "budget-friendly", "nightlife"]
 *             required:
 *               - tags
 *     responses:
 *       200:
 *         description: Personal tags saved successfully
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
 *                   example: "Personal tags saved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     tags:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: The updated array of saved tags
 *                       example: ["vegan", "outdoor", "budget-friendly", "nightlife"]
 *       400:
 *         description: Invalid request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             examples:
 *               missingTags:
 *                 summary: Missing tags array
 *                 value:
 *                   success: false
 *                   message: "tags array is required"
 *               invalidTags:
 *                 summary: Invalid tags format
 *                 value:
 *                   success: false
 *                   message: "tags must be an array of strings"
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
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Server error"
 *               error: "Failed to save tags"
 */
router.post('/save-tags', auth, savePersonalTags);

/**
 * @swagger
 * /api/user/tags:
 *   get:
 *     summary: Retrieve the authenticated user's saved personal tags
 *     description: >
 *       Returns the list of personal tags previously saved by the user.
 *       If no tags have been saved yet, an empty array is returned.
 *       Business accounts are blocked from accessing this endpoint (consistent with save logic).
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Personal tags retrieved successfully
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
 *                   example: "Your saved preferences retrieved successfully."
 *                 data:
 *                   type: object
 *                   properties:
 *                     tags:
 *                       type: array
 *                       items:
 *                         type: string
 *                       description: Array of saved personal tags
 *                       example: ["vegan", "outdoor", "fitness", "nightlife"]
 *                     hasSavedTags:
 *                       type: boolean
 *                       description: Convenience flag indicating whether any tags are saved
 *                       example: true
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Unauthorized: Please log in."
 *       403:
 *         description: Forbidden - Business accounts cannot access personal preferences
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Business accounts do not have personal preferences."
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "User not found."
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               success: false
 *               message: "Failed to retrieve preferences. Please try again."
 */
router.get('/tags', auth, getPersonalTags);

module.exports = router;
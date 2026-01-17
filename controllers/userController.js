// controllers/userController.js
const {User, PERSONAL_TAGS} = require('../models/userModel.js');
const mongoose = require('mongoose');
const Place = require('../models/placeModel.js');
const {uploadToCloudinary} = require('../utils/imageUpload.js');
const { formatDistanceToNow } = require('date-fns');
const { createNotification } = require('../controllers/notificationController.js');

// Get User Profile (Public or Own)
// controllers/userController.js
// controllers/userController.js

exports.savePersonalTags = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Please log in.",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Block Business accounts
    if (user.accountType === 'Business') {
      return res.status(403).json({
        success: false,
        message: "Business accounts cannot select personal preferences.",
      });
    }

    // Prevent replacing existing saved tags — once set, tags are immutable via this endpoint
    if (Array.isArray(user.tags) && user.tags.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Tags have already been saved and cannot be modified.'
      });
    }

    // Ensure account is set to Personal (or null → we'll set it)
    if (user.accountType !== 'Personal' && user.accountType !== null) {
      return res.status(403).json({
        success: false,
        message: "Only Personal accounts can save preferences.",
      });
    }

    const { tags } = req.body;

    if (!tags || !Array.isArray(tags) || tags.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one preference.",
      });
    }

    // Validate all tags are from PERSONAL_TAGS
    const invalidTags = tags.filter(tag => !PERSONAL_TAGS.includes(tag));

    if (invalidTags.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid preferences selected: "${invalidTags.join('", "')}". `
                + `Available options: ${PERSONAL_TAGS.join(", ")}`,
      });
    }

    // Deduplicate just in case
    const selectedTags = [...new Set(tags)];

    // Save directly to the `tags` field (as your schema expects)
    user.tags = selectedTags;

    // Optional: Auto-set accountType to Personal if still null
    if (user.accountType === null) {
      user.accountType = 'Personal';
    }

    await user.save();

    // Optional: Return mapped categories for frontend use (e.g., personalized feed)
    // const selectedCategories = [...new Set(
    //   selectedTags.map(tag => PERSONAL_TAG_TO_CATEGORY[tag]).filter(Boolean)
    // )];

    return res.status(200).json({
      success: true,
      message: "Your preferences have been saved! Enjoy a tailored experience 🎉",
      data: {
        tags: user.tags,
        // categories: selectedCategories  // Useful for filtering businesses later
      }
    });

  } catch (error) {
    console.error("savePersonalTags error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save preferences. Please try again.",
    });
  }
};

exports.getPersonalTags = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Please log in.",
      });
    }

    const user = await User.findById(userId).select('tags accountType'); // Only fetch needed fields
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Optional: Restrict to Personal accounts only (matching your save logic)
    if (user.accountType === 'Business') {
      return res.status(403).json({
        success: false,
        message: "Business accounts do not have personal preferences.",
      });
    }

    // If no tags saved yet
    const savedTags = Array.isArray(user.tags) ? user.tags : [];

    return res.status(200).json({
      success: true,
      message: savedTags.length > 0 
        ? "Your saved preferences retrieved successfully." 
        : "You haven't saved any preferences yet.",
      data: {
        tags: savedTags,
        savedTagsCount: savedTags.length,
        // Optional: include this if your frontend needs to know available options
        // availableTags: PERSONAL_TAGS,
      }
    });

  } catch (error) {
    console.error("getPersonalTags error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve preferences. Please try again.",
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const userId = req.params.id || req.user?._id || req.user?.id;
    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Build the query with conditional populate for business data
    let query = User.findById(userId)
      .populate({
        path: 'reviews',
        populate: [
          { path: 'userId', select: 'username userProfilePicture' },
          { path: 'comments.userId', select: 'username userProfilePicture' },
          { path: 'taggedUsers', select: 'username userProfilePicture' }
        ]
      });

    // Populate business data using nested populate for businessId
    query = query.populate({
      path: 'business.businessId',
      select: 'businessName location description isBusinessVerified rating reviewsCount openHours businessProfilePicture followers following followersCount followingCount tags category likes views visitedBy'
    });

    const user = await query.lean({ virtuals: true });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // FORMAT REVIEWS — same as generalFeed
    const formattedReviews = (user.reviews || []).map(review => {
      const r = { ...review };

      r.userId = review.userId?._id?.toString() || null;
      r.username = review.userId?.username || 'Unknown';
      r.userProfilePicture = review.userId?.userProfilePicture || null;
      
      // Safe date conversion: validate before calling formatDistanceToNow
      const reviewDate = review.createdAt ? new Date(review.createdAt) : null;
      r.timeframe = (reviewDate && !isNaN(reviewDate.getTime())) 
        ? formatDistanceToNow(reviewDate, { addSuffix: true })
        : 'unknown time';

      if (r.imageUrl) {
        r.image = r.imageUrl;
        delete r.imageUrl;
      }

      r.likes = Array.isArray(r.likes) ? r.likes.map(id => id.toString()) : [];

      r.comments = (r.comments || []).map(c => {
        const commentDate = c.createdAt ? new Date(c.createdAt) : null;
        return {
          userId: c.userId?._id?.toString() || null,
          username: c.userId?.username || 'Unknown',
          userProfilePicture: c.userId?.userProfilePicture || null,
          text: c.text || '',
          image: c.image || null,
          createdAt: c.createdAt,
          timeframe: (commentDate && !isNaN(commentDate.getTime()))
            ? formatDistanceToNow(commentDate, { addSuffix: true })
            : 'unknown time',
          _id: c._id.toString()
        };
      });

      // Cleanup
      ['__v', 'shareCount', 'likesCount', 'commentsCount'].forEach(key => delete r[key]);

      return r;
    });

    // BASE USER FIELDS (always included)
    const baseUser = {
      _id: user._id.toString(),
      email: user.email,
      fullname: user.fullname,
      username: user.username,
      phoneNumber: user.phoneNumber,
      bio: user.bio || '',
      accountType: user.accountType,
      userProfilePicture: user.userProfilePicture || null,
      followers: user.followers?.map(id => id.toString()) || [],
      following: user.following?.map(id => id.toString()) || [],
      followersCount: user.followersCount || 0,
      followingCount: user.followingCount || 0,
      createdAt: user.createdAt,
      isActive: user.isActive,
      reviews: formattedReviews,
      posts: user.posts || [],
    };

    // ONLY ADD BUSINESS FIELDS IF accountType === 'Business'
    if (user.accountType === 'Business') {
      // Get business data from the populated array
      const businessData = (user.business && user.business.length > 0) 
        ? user.business[0].businessId 
        : {};
      
      Object.assign(baseUser, {
        businessName: businessData.businessName || user.businessName || '',
        location: businessData.location || user.location || '',
        description: businessData.description || user.description || '',
        isBusinessVerified: businessData.isBusinessVerified || user.isBusinessVerified || false,
        rating: businessData.rating || user.rating || 0,
        reviewsCount: businessData.reviewsCount || user.reviewsCount || 0,
        openHours: businessData.openHours || user.openHours || '',
        businessFollowers: (businessData.followers && businessData.followers.length) || user.businessFollowers || 0,
        businessProfilePicture: businessData.businessProfilePicture || user.businessProfilePicture || null,
        followers: businessData.followers?.map(id => id.toString()) || [],
        following: businessData.following?.map(id => id.toString()) || [],
        followersCount: businessData.followersCount || 0,
        followingCount: businessData.followingCount || 0,
        tags: businessData.tags || user.tags || [],
        category: businessData.category || user.category || '',
        likes: businessData.likes?.length || user.likes || 0,
        views: businessData.views || user.views || 0,
        visitedBy: businessData.visitedBy?.map(id => id.toString()) || user.visitedBy?.map(id => id.toString()) || [],
        profileLinks: user.profileLinks || [],
      });
    }

    res.json({
      success: true,
      user: baseUser
    });

  } catch (err) {
    console.error('getProfile error:', err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get a user's followers count (public)
exports.getUserFollowersCount = async (req, res) => {
  try {
    const userId = req.params.userId;
    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID is required' });
    }

    if (!userId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const user = await User.findById(userId).select('followers followersCount').lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Prefer explicit followersCount if present, otherwise derive from array
    const count = typeof user.followersCount === 'number' ? user.followersCount : (Array.isArray(user.followers) ? user.followers.length : 0);

    return res.status(200).json({ success: true, followersCount: count });
  } catch (err) {
    console.error('getUserFollowersCount error →', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
// Edit Profile (bio, username)
exports.updateProfile = async (req, res) => {
    const userId = req.user._id;
    const { username, fullname, bio, profileLinks, image } = req.body; // image = Cloudinary URL string

    const updateData = {};

    // Handle username
    if (username !== undefined && username.trim()) {
        updateData.username = username.trim();
    }

    // Handle fullname
    if (fullname !== undefined && fullname.trim()) {
        updateData.fullname = fullname.trim();
    }

    // Handle bio
    if (bio !== undefined) {
        updateData.bio = bio.trim() || ''; // allow empty bio
    }

    // Handle image URL from frontend (from /uploadFile)
    if (image && typeof image === 'string' && image.trim().startsWith('http')) {
        updateData.userProfilePicture = image.trim();
    }

    // Handle profileLinks (array of strings)
    // Handle profileLinks – MERGE new links with existing ones
if (profileLinks !== undefined) {
    let newLinks = [];

    // Parse the incoming links (in case it's a JSON string)
    try {
        newLinks = typeof profileLinks === 'string' ? JSON.parse(profileLinks) : profileLinks;
    } catch (e) {
        return res.status(400).json({
            success: false,
            message: 'Invalid profileLinks format. Send as JSON array.'
        });
    }

    if (!Array.isArray(newLinks)) {
        return res.status(400).json({
            success: false,
            message: 'profileLinks must be an array of URLs'
        });
    }

    // Clean and validate each URL
    const cleanedNewLinks = newLinks
        .map(link => link?.trim())
        .filter(link => link && (link.startsWith('http://') || link.startsWith('https://')));

    // Get current user to read existing links
    const currentUser = await User.findById(userId);

    // Start with existing links (so nothing gets deleted)
    const existingLinks = currentUser.profileLinks || [];

    // Merge: keep all old links + add the new ones (duplicates removed)
    const mergedLinks = [...existingLinks];

    cleanedNewLinks.forEach(newUrl => {
        // Only add if it's not already there (case-insensitive + trim)
        const normalizedNew = newUrl.toLowerCase();
        const alreadyExists = mergedLinks.some(existing => 
            existing.toLowerCase() === normalizedNew
        );

        if (!alreadyExists) {
            mergedLinks.push(newUrl); // keep original case
        }
    });

    updateData.profileLinks = mergedLinks;
}

    // If nothing to update
    if (Object.keys(updateData).length === 0) {
        return res.status(400).json({
            success: false,
            message: 'No valid fields to update'
        });
    }

    const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: updateData },
        { new: true, runValidators: true }
    ).select('username fullname bio userProfilePicture profileLinks');

    if (!updatedUser) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }

    return res.json({
        success: true,
        message: 'Profile updated successfully',
        user: {
            username: updatedUser.username,
            fullname: updatedUser.fullname,
            bio: updatedUser.bio,
            userProfilePicture: updatedUser.userProfilePicture,
            profileLinks: updatedUser.profileLinks
        }
    });
};

// Create Post
exports.createPost = async (req, res) => {
  try {
    const { caption, taggedUsernames, images } = req.body;
    const userId = req.user._id;               // from auth middleware

    // ---------- 1. Validate files ----------
    // if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
    //   return res.status(400).json({
    //     success: false,
    //     message: 'At least one image is required.'
    //   });
    // }

    // ---------- 2. Upload all images ----------
    // const uploadedUrls = await Promise.all(
    //   req.files.map(file => uploadToCloudinary(file))
    // ).then(results => results.map(r => r.secure_url));

    // ---------- 3. Resolve tagged users ----------
    const taggedUsers = await User.find({
      username: { $in: (taggedUsernames || []).filter(Boolean) }
    }).select('_id');

    // ---------- 4. Build post object ----------
    const newPost = {                 // plural
      caption,
      taggedUsers: taggedUsers.map(u => u._id),
      images
    };

    // ---------- 5. Atomically push & return ----------
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $push: { posts: newPost } },
      { new: true, runValidators: true, select: 'posts' } // only need posts for response
    );

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const justCreated = updatedUser.posts[updatedUser.posts.length - 1];

    res.status(201).json({ success: true, post: justCreated });
  } catch (err) {
    console.error('createPost error →', err);
    res.status(500).json({ error: err.message });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { caption, taggedUsernames, image } = req.body; // images: base64 strings
    const userId = req.user._id;

    // Find user and the post
    const user = await User.findOne({ _id: userId, 'posts._id': postId });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const post = user.posts.id(postId);

    // Update caption if provided
    if (caption !== undefined) post.caption = caption;

    // Replace images if new base64 array is provided
    if (Array.isArray(image) && image.length > 0) {
      const uploadedUrls = await Promise.all(
        image.filter(img => img).map(base64 => uploadToCloudinary({ buffer: Buffer.from(base64.split(',')[1], 'base64'), originalname: 'post.jpg' }))
      ).then(results => results.map(r => r.secure_url));

      post.images = uploadedUrls;
    }

    // Update tagged users if provided
    if (Array.isArray(taggedUsernames)) {
      const taggedUsers = await User.find({
        username: { $in: taggedUsernames.filter(Boolean) }
      }).select('_id');
      post.taggedUsers = taggedUsers.map(u => u._id);
    }

    await user.save();

    const updatedPost = user.posts.id(postId);
    res.json({ success: true, post: updatedPost });
  } catch (err) {
    console.error('updatePost error →', err);
    res.status(500).json({ error: err.message });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { posts: { _id: postId } } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (err) {
    console.error('deletePost error →', err);
    res.status(500).json({ error: err.message });
  }
};

// Modified controller to fetch posts for the authenticated user (using req.user._id)
exports.getUserPosts = async (req, res) => {
  try {
    const id = req.user._id; // Use authenticated user's ID from req.user (assuming auth middleware sets this)
    const user = await User.findById(id).select('posts').lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, posts: user.posts });
  } catch (err) {
    console.error('getUserPosts error →', err);
    res.status(500).json({ error: err.message });
  }
};
// Follow/Unfollow User - Redesigned with atomic operations
// controllers/userController.js or routes/follow.js

// const { User } = require('../models/User');
// const { createNotification } = require('../utils/notificationUtils'); // Adjust path as needed
// const { getIo } = require('../socketManager'); // Import getIo to access initialized io

exports.followAndUnfollowUser = async (req, res) => {
  const startTime = Date.now();

  try {
    console.log('followAndUnfollowUser: START');
    const { id } = req.params; // User being followed/unfollowed
    const userId = req.user?._id;
    const username = req.user?.username || req.user?.fullname || 'A user';
    const userProfilePicture = req.user?.userProfilePicture || null;

    if (!userId || !id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid request: missing user or target ID',
      });
    }

    if (userId.toString() === id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot follow or unfollow yourself.',
      });
    }

    // Check current follow status efficiently (only fetch following array)
    const currentUser = await User.findById(userId).select('following').lean();
    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'Your account not found.',
      });
    }

    const isCurrentlyFollowing = currentUser.following
      .some(fId => fId.toString() === id.toString());

    let io;
    try {
      io = getIo(); // Get the initialized Socket.IO instance
    } catch (err) {
      console.warn('Socket.IO not initialized yet');
    }

    if (isCurrentlyFollowing) {
      // === UNFOLLOW ===
      console.log('Performing UNFOLLOW');

      await Promise.all([
        User.findByIdAndUpdate(userId, { $pull: { following: id } }),
        User.findByIdAndUpdate(id, { $pull: { followers: userId } }),
      ]);

      // Optional: You could emit an 'unfollow' event if needed on frontend
      // io?.to(`user_${id}`).emit('followerRemoved', { followerId: userId });
      return res.json({
        success: true,
        following: false,
        message: 'User unfollowed successfully.',
      });
    } else {
      // === FOLLOW ===
      console.log('Performing FOLLOW');

      await Promise.all([
        User.findByIdAndUpdate(userId, { $addToSet: { following: id } }),
        User.findByIdAndUpdate(id, { $addToSet: { followers: userId } }),
      ]);

      // Create notification in background (non-blocking)
      createNotification(
        id,                    // recipient
        'follow',                    // type
        `${username} started following you.`, 
        null,                        // link
        null,                        // image
        null,                        // ref1
        null,                        // ref2
        userId                       // actorId
      )
      .then(async (notification) => {
        if (!notification) return;

        console.log('Follow notification created:', notification._id);

        // Emit real-time event to the target user
        if (io) {
          io.to(`user_${id}`).emit('newFollower', {
            followerId: userId,
            followerName: username,
            followerAvatar: userProfilePicture,
            timestamp: new Date(),
            notification: {
              _id: notification._id,
              message: notification.message,
              type: notification.type,
              createdAt: notification.createdAt,
              read: false,
            },
          });

          // Optional: Emit unread count update
          // You can enhance this with a proper unread count query if needed
          io.to(`user_${id}`).emit('unreadNotificationsUpdated');
        }
      })
      .catch(err => {
        console.error('Failed to create follow notification (non-critical):', err.message);
        // Do NOT fail the follow action because of notification error
      });

      return res.json({
        success: true,
        following: true,
        message: 'User followed successfully.',
      });
    }
  } catch (err) {
    console.error('followAndUnfollowUser ERROR:', err.message);
    
    if (!res.headersSent) {
      return res.status(500).json({
      success: false,
      message: 'An error occurred while processing your request.',
      error: err.message,               // ← force it
      stack: err.stack?.split('\n')     // optional – very useful
  });
    }
  } finally {
    const duration = Date.now() - startTime;
    console.log(`followAndUnfollowUser completed in ${duration}ms`);
  }
};

exports.savePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const currentUserId = req.user._id;

    if (!postId) {
      return res.status(400).json({ success: false, message: "postId is required" });
    }

    // 1. Find the owner and the specific post
    const ownerUser = await User.findOne(
      { "posts._id": postId },
      { "posts.$": 1 } 
    );

    if (!ownerUser) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const post = ownerUser.posts[0];
    
    // 2. Determine if we are Saving or Unsaving
    const isAlreadySaved = post.savedBy.some(id => id.toString() === currentUserId.toString());

    let updateQuery;
    if (isAlreadySaved) {
      // Logic for UNSAVING
      updateQuery = {
        $pull: { "posts.$.savedBy": currentUserId },
        $inc: { "posts.$.saved": -1 }
      };
    } else {
      // Logic for SAVING
      updateQuery = {
        $addToSet: { "posts.$.savedBy": currentUserId },
        $inc: { "posts.$.saved": 1 }
      };
    }

    // 3. Apply the atomic update
    const updatedUser = await User.findOneAndUpdate(
      { "posts._id": postId },
      updateQuery,
      { new: true }
    );

    // 4. Extract updated post count
    const updatedPost = updatedUser.posts.id(postId);

    res.json({
      success: true,
      message: isAlreadySaved ? "Post unsaved" : "Post saved",
      isSaved: !isAlreadySaved, // Tell frontend the new state
      data: {
        postId: postId,
        saved: updatedPost.saved
      }
    });

  } catch (err) {
    console.error('savePost error:', err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.getUserFavorites = async (req, res) => {
  try {
    // Optional pagination
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { likedBy: req.user._id };

    const [places, total] = await Promise.all([
      Place.find(query)   
        .select('name city rating priceLevel profilePicture googleReviews images overview pricing subcategories types category website phone formattedAddress likesCount')
        .sort({ followersCount: -1, rating: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Place.countDocuments(query)
    ]);

    if (!places || places.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No favorites found',
        count: 0,
        total: 0,
        page: parseInt(page),
        data: []
      });
    }

    res.status(200).json({
      success: true,
      count: places.length,
      // total,
      // page: parseInt(page),
      data: places
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
}

// Get posts saved by the authenticated user (supports pagination)
exports.getSavedPosts = async (req, res) => {
  try {
    const currentUserId = req.user._id; // This is already an ObjectId

    const page = Math.max(1, parseInt(req.query.page || '1'));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20')));
    const skip = (page - 1) * limit;

    const pipeline = [
      { $unwind: '$posts' },
      { $match: { 'posts.savedBy': currentUserId } }, // ← Use directly, no conversion needed
      { $sort: { 'posts.createdAt': -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
          _id: '$posts._id',
          ownerId: '$_id',
          ownerUsername: { $ifNull: ['$businessName', '$username'] }, // Better for business accounts
          ownerProfilePicture: { $ifNull: ['$userProfilePicture', '$profilePicture'] },
          images: '$posts.images',
          caption: { $ifNull: ['$posts.caption', ''] },
          likesCount: { $size: { $ifNull: ['$posts.likes', []] } },
          commentsCount: { $size: { $ifNull: ['$posts.comments', []] } },
          savedCount: { $size: { $ifNull: ['$posts.savedBy', []] } },
          createdAt: '$posts.createdAt'
        }
      }
    ];

    const results = await User.aggregate(pipeline);

    const data = results.map(p => ({
      _id: p._id?.toString(),
      ownerId: p.ownerId?.toString(),
      ownerUsername: p.ownerUsername || 'Unknown User',
      ownerProfilePicture: p.ownerProfilePicture || null,
      images: p.images || [],
      caption: p.caption || '',
      likesCount: p.likesCount || 0,
      commentsCount: p.commentsCount || 0,
      savedCount: p.savedCount || 0,
      isSaved: true, // Since it's from savedBy
      createdAt: p.createdAt
    }));

    res.status(200).json({
      success: true,
      count: data.length,
      page,
      limit,
      data
    });
  } catch (err) {
    console.error('getSavedPosts error →', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
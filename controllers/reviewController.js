const Review = require('../models/reviewModel.js');
const mongoose = require('mongoose')
const { User } = require('../models/userModel.js');
const { formatDistanceToNow } = require('date-fns');
const {uploadToCloudinary} = require('../utils/imageUpload.js');
const DatauriParser = require('datauri/parser'); // For converting buffer to data URI
const path = require('path');
const catchAsync = require('../utils/catchAsync.js');
const { createNotification } = require('../controllers/notificationController.js')
const { getIo } = require('../utils/socketIO.js');

// Helper: Social Share Links
const generateShareLinks = (text, imageUrl = '') => {
    const encodedText = encodeURIComponent(text);
    const appUrl = encodeURIComponent('https://yourapp.com/reviews');
    return {
        twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${appUrl}`,
        whatsapp: `https://wa.me/?text=${encodedText}%20${appUrl}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${appUrl}`
    };
};

exports.createReview = async (req, res) => {
  try {
    const { rating, text, image, taggedUsernames, taggedUsers: taggedUsersFromBody } = req.body || {};

    // Authentication check
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    // Validate required input
    if (!text?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Review text is required.'
      });
    }

    // Optional rating validation
    let parsedRating;
    if (rating !== undefined) {
      parsedRating = parseInt(rating, 10);
      if (isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be an integer between 1 and 5.'
        });
      }
    }

    // ---------- Resolve Tagged Users (accept both field names) ----------
    const usernamesToTag = taggedUsernames || taggedUsersFromBody || [];
    console.log('Received usernames to tag:', usernamesToTag);

    let taggedUserIds = []; // Renamed to avoid conflict

    if (Array.isArray(usernamesToTag) && usernamesToTag.length > 0) {
      const validUsernames = usernamesToTag.filter(Boolean);
      // console.log('Searching for usernames:', validUsernames);

      const foundUsers = await User.find({
        username: { $in: validUsernames }
      }).select('_id username');

      // console.log('Found users:', foundUsers.map(u => ({ id: u._id.toString(), username: u.username })));

      taggedUserIds = foundUsers.map(u => u._id);
    } else {
      // console.log('No usernames provided for tagging');
    }

    // ---------- Build Review Payload ----------
    const reviewPayload = {
      userId,
      rating: parsedRating,
      text: text.trim(),
      image: image?.trim() || '',
      taggedUsers: taggedUserIds,
      likes: [],
      comments: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // console.log('Creating review with taggedUsers:', taggedUserIds.map(id => id.toString()));

    // Create in dedicated Review collection
    const createdReview = await Review.create(reviewPayload);

    // Push embedded version to User's reviews array
    const reviewToPush = {
      _id: createdReview._id,
      userId: createdReview.userId,
      rating: createdReview.rating,
      text: createdReview.text,
      image: createdReview.image || '',
      taggedUsers: createdReview.taggedUsers || [],
      likes: [],
      comments: [],
      createdAt: createdReview.createdAt,
      updatedAt: createdReview.updatedAt
    };

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $push: { reviews: reviewToPush },
        $set: { updatedAt: new Date() }
      },
      { new: true, select: 'username userProfilePicture' }
    );

    if (!updatedUser) {
      await Review.deleteOne({ _id: createdReview._id });
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Response
    const reviewResponse = {
      _id: createdReview._id.toString(),
      userId: userId.toString(),
      username: updatedUser.username,
      userProfilePicture: updatedUser.userProfilePicture || null,
      rating: createdReview.rating || null,
      text: createdReview.text,
      image: createdReview.image || null,
      taggedUsers: taggedUserIds.map(id => id.toString()),
      likes: [],
      comments: [],
      createdAt: createdReview.createdAt,
      timeframe: formatDistanceToNow(createdReview.createdAt, { addSuffix: true })
    };

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      review: reviewResponse
    });

  } catch (err) {
    console.error('createReview error →', err);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: process.env.NODE_ENV === 'production' ? undefined : err.message
    });
  }
};
// CREATE
// exports.createGeneralReview = async (req, res) => {
//     try {
//         // Dev: log incoming payload to help diagnose undefined.length errors
//         // console.log('createGeneralReview called. req.body:', req.body, 'req.user:', req.user && (req.user._id || req.user.id));

//         const { rating, text, image } = req.body || {};
//         const userId = req.user && (req.user._id || req.user.id);

//         if (!userId) return res.status(401).json({ error: 'Unauthorized' });
//         if (rating === undefined || rating === null || rating < 1 || rating > 5 || !text) {
//             return res.status(400).json({ error: 'Rating (1-5) and text required' });
//         }

//         // if (!req.file) {
//         //     return res.status(400).json({ success: false, message: 'No image file provided.' });
//         // }
        
//         // if (req.file) {
//         //     const parser = new DatauriParser();
//         //     const dataUri = parser.format(path.extname(req.file.originalname).toString(), req.file.buffer);
//         //     const result = await uploadToCloudinary(req.file);
//         //     image = result.secure_url;
//         // }

//         const review = new GeneralReview({
//             userId,
//             rating: parseInt(rating),
//             text,
//             image
//         });

//         const saved = await review.save();
//         // populate and convert to object for safe mutation
//         await saved.populate('userId', 'username profilePic');
//         const reviewObj = saved.toObject({ virtuals: true });

//         reviewObj.timeframe = formatDistanceToNow(saved.createdAt, { addSuffix: true });
//         // reviewObj.shareLinks = generateShareLinks(saved.text, saved.image);

//         if (process.env.NODE_ENV !== 'production') console.log('createGeneralReview: saved review id', saved._id);

//         res.status(201).json({ success: true, review: reviewObj });
//     } catch (err) {
//         if (process.env.NODE_ENV !== 'production') {
//             console.error('createGeneralReview error', err);
//             return res.status(500).json({ error: err.message, stack: err.stack });
//         }
//         res.status(500).json({ error: err.message });
//     }
// };

// EDIT
exports.editGeneralReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const { rating, text, image } = req.body;
        const userId = req.user._id;

        const updateFields = {};
        if (rating) updateFields.rating = parseInt(rating);
        if (text) updateFields.text = text;
        updateFields.updatedAt = Date.now();

        const review = await Review.findOneAndUpdate(
        { _id: reviewId, userId },
        { $set: updateFields },
        { new: true }
        ).populate('userId', 'username userProfilePicture');

        if (!review) return res.status(404).json({ error: 'Review not found or unauthorized' });

        review.timeframe = formatDistanceToNow(review.updatedAt || review.createdAt, { addSuffix: true });
        review.shareLinks = generateShareLinks(review.text, review.imageUrl);

        res.json({ success: true, review });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// DELETE
exports.deleteGeneralReview = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const userId = req.user._id;

        const review = await Review.findOneAndDelete({ _id: reviewId, userId });
        if (!review) return res.status(404).json({ error: 'Review not found or unauthorized' });

        res.json({ success: true, message: 'Review deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// LIKE (Toggle)
exports.likeGeneralReview = catchAsync(async (req, res) => {
  const { reviewId } = req.params;
  const userId       = req.user._id || req.user.id;
  const username     = req.user.username || req.user.name;

  // console.log('likeGeneralReview called by userId:', userId, 'for reviewId:', reviewId);

  // ---- validation -------------------------------------------------
  if (!reviewId) {
    return res.status(400).json({ success: false, message: 'Review ID is required.' });
  }
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return res.status(400).json({ success: false, message: 'Invalid review ID format.' });
  }

  // ---- find review and populate userId (correct field name) -----
  const review = await Review.findById(reviewId)
    .populate('userId', 'username userProfilePicture'); // ← FIXED: 'userId'

  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }

  // ---- check if author exists (now works) -----------------------
  if (!review.userId) {
    return res.status(404).json({ success: false, message: 'Review author no longer exists.' });
  }

  // ---- prevent self-like -----------------------------------------
  if (review.userId._id.toString() === userId.toString()) {
    return res.status(400).json({ success: false, message: 'You cannot like your own review.' });
  }

  // ---- ensure likes array -----------------------------------------
  if (!Array.isArray(review.likes)) {
    // console.log('likeGeneralReview: review.likes was not an array, initializing');
    review.likes = [];
  }

  // ---- toggle like ------------------------------------------------
  const alreadyLiked = review.likes.some(id => id.toString() === userId.toString());
  let createdNotification = null;

  if (alreadyLiked) {
    // UNLIKE
    review.likes = review.likes.filter(id => id.toString() !== userId.toString());
    review.likesCount = Math.max(0, (review.likesCount || 0) - 1);
  } else {
    // LIKE
    review.likes.push(userId);
    review.likesCount = (review.likesCount || 0) + 1;

    // ---- create notification ------------------------------------
    try {
      const reviewText = review.text.trim();
      const shortText = reviewText.length > 50 
        ? reviewText.substring(0, 47) + '...' 
        : reviewText;

      // Avoid wrapping the review text in quotes to prevent escaped quote characters
      const safeShortText = shortText.replace(/\"/g, '"');
      const message = `${username} liked your review: ${safeShortText}`;

      createdNotification = await createNotification(
        review.userId._id,                   // recipient
        'review_like',
        message,
        null,
        null,
        review._id,
        userId
      );
    } catch (err) {
      console.error('likeGeneralReview: notification error ->', err);
      if (process.env.NODE_ENV !== 'production') {
        return res.status(500).json({
          success: false,
          message: 'Failed to create like notification',
          error: err.message,
        });
      }
    }
  }

  await review.save();

  // ---- Socket.IO --------------------------------------------------
  const io = getIo();
  if (io) {
    io.to(`user_${review.userId._id}`).emit('reviewLiked', {
      reviewId: review._id,
      likerId: userId,
      likerName: username,
      likesCount: review.likesCount,
      timestamp: new Date(),
    });

    io.to(`review_${review._id}`).emit('reviewLikeUpdate', {
      reviewId: review._id,
      likesCount: review.likesCount,
      isLikedByCurrentUser: !alreadyLiked,
    });
  }

  // ---- response ---------------------------------------------------
  res.status(200).json({
    success: true,
    message: alreadyLiked ? 'Review unliked.' : 'Review liked.',
    review: {
      _id: review._id,
      likesCount: review.likesCount,
      isLiked: !alreadyLiked,
    },
    createdNotification,
  });
});

// COMMENT
exports.commentOnGeneralReview = catchAsync(async (req, res) => {
  const { reviewId } = req.params;
  const { text, image } = req.body;        // image is optional
  const userId   = req.user._id || req.user.id;
  const username = req.user.username || req.user.name;

  // ---- validation -------------------------------------------------
  if (!reviewId) {
    return res.status(400).json({ success: false, message: 'Review ID is required.' });
  }
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return res.status(400).json({ success: false, message: 'Invalid review ID format.' });
  }
  if (!text?.trim()) {
    return res.status(400).json({ success: false, message: 'Comment text required.' });
  }

  // ---- find review & populate author -------------------------------
  const review = await Review.findById(reviewId)
    .populate('userId', 'username userProfilePicture');

  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }

  // ---- author must exist -------------------------------------------
  if (!review.userId) {
    return res.status(404).json({ success: false, message: 'Review author no longer exists.' });
  }

  // ---- prevent empty comments array --------------------------------
  if (!Array.isArray(review.comments)) review.comments = [];

  // ---- sanitize existing comments (fix array images) ----------------
  review.comments = review.comments.map(c => ({
    ...c,
    image: typeof c.image === 'string' ? c.image : '', // convert [] or undefined to ""
  }));

  // ---- push new comment --------------------------------------------
  const newComment = {
    userId,
    text: text.trim(),
    image: typeof image === 'string' ? image : '',  // ensure it's a string, default to ""
    createdAt: new Date(),
  };
  review.comments.push(newComment);
  await review.save();

  // ---- populate the freshly added comment ---------------------------
  await review.populate('comments.userId', 'username userProfilePicture');
  const comment = review.comments[review.comments.length - 1];
  comment.timeframe = formatDistanceToNow(comment.createdAt, { addSuffix: true });

  // ---- create notification (skip if commenter === review author) ---
  let createdNotification = null;
  if (review.userId._id.toString() !== userId.toString()) {
    try {
      const reviewText = review.text.trim();
      const shortText = reviewText.length > 50
        ? reviewText.substring(0, 47) + '...'
        : reviewText;

      const safeShortText = shortText.replace(/\"/g, '"');
      const message = `${username} commented on your review: ${safeShortText}`;

      createdNotification = await createNotification(
        review.userId._id,      // recipient
        'review_comment',
        message,
        null,
        null,
        review._id,
        null,
        userId                   // commenterId as 8th param
      );
    } catch (err) {
      console.error('commentOnGeneralReview: notification error ->', err);
      if (process.env.NODE_ENV !== 'production') {
        return res.status(500).json({
          success: false,
          message: 'Failed to create comment notification',
          error: err.message,
        });
      }
    }
  }

  // ---- Socket.IO real-time update ----------------------------------
  const io = getIo();
  if (io) {
    // Notify the review author
    io.to(`user_${review.userId._id}`).emit('reviewCommented', {
      reviewId: review._id,
      commentId: comment._id,
      commenterId: userId,
      commenterName: username,
      text: comment.text,
      image: comment.image,
      timestamp: comment.createdAt,
    });

    // Broadcast to anyone watching the review (e.g., feed)
    io.to(`review_${review._id}`).emit('reviewCommentUpdate', {
      reviewId: review._id,
      comment: {
        _id: comment._id,
        userId: comment.userId._id,
        username: comment.userId.username,
        userProfilePicture: comment.userId.userProfilePicture,
        text: comment.text,
        image: comment.image,
        createdAt: comment.createdAt,
        timeframe: comment.timeframe,
      },
    });
  }

  // ---- response ----------------------------------------------------
  res.status(200).json({
    success: true,
    message: 'Comment added.',
    comment: {
      _id: comment._id,
      userId: comment.userId._id,
      username: comment.userId.username,
      userProfilePicture: comment.userId.userProfilePicture,
      text: comment.text,
      image: comment.image,
      createdAt: comment.createdAt,
      timeframe: comment.timeframe,
    },
    createdNotification,
  });
});

exports.deleteReviewComment = catchAsync(async (req, res) => {
  const { reviewId, commentId } = req.params;
  const userId = req.user._id || req.user.id;

  // ---- validation -------------------------------------------------
  if (!reviewId || !commentId) {
    return res.status(400).json({
      success: false,
      message: 'Review ID and Comment ID are required.',
    });
  }

  if (
    !mongoose.Types.ObjectId.isValid(reviewId) ||
    !mongoose.Types.ObjectId.isValid(commentId)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format.',
    });
  }

  // ---- find review ------------------------------------------------
  const review = await Review.findById(reviewId);

  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }

  // ---- find comment index -----------------------------------------
  const commentIndex = review.comments.findIndex(
    (c) => c._id.toString() === commentId
  );

  if (commentIndex === -1) {
    return res.status(404).json({ success: false, message: 'Comment not found.' });
  }

  const comment = review.comments[commentIndex];

  // ---- authorization: only comment author or review owner ----------
  const isCommentAuthor = comment.userId.toString() === userId.toString();
  const isReviewAuthor = review.userId.toString() === userId.toString();

  if (!isCommentAuthor && !isReviewAuthor) {
    return res.status(403).json({
      success: false,
      message: 'You can only delete your own comments.',
    });
  }

  // ---- delete comment ---------------------------------------------
  review.comments.splice(commentIndex, 1);
  await review.save();

  // ---- Socket.IO: only broadcast to review room (no user notify) ---
  const io = getIo();
  if (io) {
    io.to(`review_${reviewId}`).emit('reviewCommentDeleted', {
      reviewId,
      commentId,
      timestamp: new Date(),
    });
  }

  // ---- response ---------------------------------------------------
  res.status(200).json({
    success: true,
    message: 'Comment deleted successfully.',
    reviewId,
    commentId,
  });
});

// SHARE (Increment + Links)
exports.shareGeneralReview = async (req, res) => {
    try {
        const { reviewId } = req.params;

        const review = await Review.findByIdAndUpdate(
        reviewId,
        { $inc: { shareCount: 1 } },
        { new: true }
        ).populate('userId', 'username userProfilePicture');

        if (!review) return res.status(404).json({ error: 'Review not found' });

        review.timeframe = formatDistanceToNow(review.createdAt, { addSuffix: true });
        review.shareLinks = generateShareLinks(review.text, review.imageUrl);

        res.json({ success: true, shareCount: review.shareCount, shareLinks: review.shareLinks });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// GET FEED
// exports.getGeneralFeed = async (req, res) => {
//     try {
//         const reviews = await GeneralReview.find()
//         .populate('userId', 'username profilePic')
//         .populate('comments.userId', 'username profilePic')
//         .sort({ createdAt: -1 });

//         reviews.forEach(r => {
//         r.timeframe = formatDistanceToNow(r.createdAt, { addSuffix: true });
//         r.comments.forEach(c => {
//             c.timeframe = formatDistanceToNow(c.createdAt, { addSuffix: true });
//         });
//         r.shareLinks = generateShareLinks(r.text, r.image);
//         });

//         res.json(reviews);
//     } catch (err) {
//         res.status(500).json({ error: err.message });
//     }
// };

exports.getGeneralFeed = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate('userId', 'username userProfilePicture')
            .populate('comments.userId', 'username userProfilePicture')
            .sort({ createdAt: -1 });

        const formattedReviews = reviews.map(r => {
            const reviewObj = r.toObject(); // Convert Mongoose doc to plain JS object

            // Flatten userId: replace with just the string ID
            reviewObj.userId = reviewObj.userId?._id?.toString() || null;

            // Move username to root level
            reviewObj.username = r.userId?.username || 'Unknown';

            // Optional: include profilePic at root if needed
            reviewObj.userProfilePicture = r.userId?.userProfilePicture || null;

            // Format timeframes
            reviewObj.timeframe = formatDistanceToNow(r.createdAt, { addSuffix: true });

            // Format comments
            reviewObj.comments = reviewObj.comments.map(c => ({
                ...c,
                userId: c.userId?._id?.toString() || null,
                username: c.userId?.username || 'Unknown',
                userProfilePicture: c.userId?.userProfilePicture || null,
                timeframe: formatDistanceToNow(c.createdAt, { addSuffix: true })
            }));

            // Clean up internal fields
            delete reviewObj.__v;
            delete reviewObj.shareCount;
            // Optionally remove original populated user objects if not needed
            // (they're already extracted)

            // Generate share links
            // reviewObj.shareLinks = generateShareLinks(reviewObj.text, reviewObj.image);

            return reviewObj;
        });

        res.json(formattedReviews);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// exports.searchReviews = catchAsync(async (req, res) => {
//   const { q: keyword, page = 1, limit = 20 } = req.query;

//   // ---- Validation ----
//   if (!keyword || keyword.trim().length < 2) {
//     return res.status(400).json({
//       success: false,
//       message: 'Search keyword must be at least 2 characters.'
//     });
//   }

//   const searchTerm = keyword.trim();
//   const pageNum = Math.max(1, parseInt(page));
//   const limitNum = Math.min(50, Math.max(1, parseInt(limit))); // cap at 50
//   const skip = (pageNum - 1) * limitNum;

//   // ---- MongoDB Text Search (Recommended & Fast) ----
//   // Make sure you have a text index on Review model:
//   // Review.createIndex({ text: "text", "taggedUsers.username": "text" }) // or just { text: "text" }

//   const reviews = await Review.aggregate([
//     {
//       $match: {
//         $text: { $search: searchTerm }
//       }
//     },
//     { $sort: { score: { $meta: "textScore" }, createdAt: -1 } },
//     { $skip: skip },
//     { $limit: limitNum },

//     // Lookup author info
//     {
//       $lookup: {
//         from: 'users',
//         localField: 'userId',
//         foreignField: '_id',
//         as: 'author'
//       }
//     },
//     { $unwind: { path: '$author', preserveNullAndEmptyArrays: true } },

//     // Lookup tagged users (optional, populate their usernames)
//     {
//       $lookup: {
//         from: 'users',
//         localField: 'taggedUsers',
//         foreignField: '_id',
//         as: 'taggedUserDetails'
//       }
//     },

//     // Final projection (same shape as your frontend expects)
//     {
//       $project: {
//         _id: { $toString: '$_id' },
//         userId: { $toString: '$userId' },
//         username: '$author.username',
//         userProfilePicture: '$author.userProfilePicture',
//         rating: 1,
//         text: 1,
//         image: 1,
//         taggedUsers: {
//           $map: {
//             input: '$taggedUserDetails',
//             as: 'user',
//             in: { $toString: '$$user._id' }
//           }
//         },
//         likes: { $size: { $ifNull: ['$likes', []] } },
//         commentsCount: { $size: { $ifNull: ['$comments', []] } },
//         createdAt: 1,
//         timeframe: {
//           $dateToString: { format: "%Y-%m-%dT%H:%M:%S.%LZ", date: "$createdAt" }
//         }
//       }
//     }
//   ]);

//   // Format timeframe nicely (e.g., "2 hours ago")
//   const formattedReviews = reviews.map(review => ({
//     ...review,
//     timeframe: formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })
//   }));

//   // Optional: Get total count for pagination
//   const totalPipeline = [
//     { $match: { $text: { $search: searchTerm } } },
//     { $count: "total" }
//   ];
//   const totalResult = await Review.aggregate(totalPipeline);
//   const total = totalResult[0]?.total || 0;

//   res.status(200).json({
//     success: true,
//     count: formattedReviews.length,
//     pagination: {
//       page: pageNum,
//       limit: limitNum,
//       total,
//       hasMore: skip + formattedReviews.length < total
//     },
//     data: {
//       reviews: formattedReviews
//     }
//   });
// });

exports.searchReviews = catchAsync(async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Search query must be at least 2 characters.'
    });
  }

  const reviews = await Review.find({
    text: { $regex: q.trim(), $options: 'i' }
  })
    .sort({ createdAt: -1 })
    .limit(30)
    .populate('userId', 'username userProfilePicture')
    .populate('comments.userId', 'username userProfilePicture');

  if (reviews.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'No reviews found matching your search.'
    });
  }

  const formattedReviews = reviews.map(r => {
    const review = r.toObject();

    // Main review user
    review.userId = review.userId?._id?.toString() || null;
    review.username = r.userId?.username || 'Unknown';
    review.userProfilePicture = r.userId?.userProfilePicture || null;
    review.timeframe = formatDistanceToNow(r.createdAt, { addSuffix: true });

    // Rename imageUrl → image (if exists)
    if (review.imageUrl) {
      review.image = review.imageUrl;
      delete review.imageUrl;
    }

    // Keep likes as array of strings
    if (Array.isArray(review.likes)) {
      review.likes = review.likes.map(id => id.toString());
    }

    // Format comments exactly like generalFeed
    review.comments = review.comments.map(c => ({
      userId: c.userId?._id?.toString() || null,
      username: c.userId?.username || 'Unknown',
      userProfilePicture: c.userId?.userProfilePicture || null,
      text: c.text || '',
      image: c.image || null, // supports image in comment
      createdAt: c.createdAt,
      timeframe: formatDistanceToNow(c.createdAt, { addSuffix: true }),
      _id: c._id.toString()
    }));

    // Clean up
    delete review.__v;
    delete review.shareCount;
    delete review.likesCount;
    delete review.commentsCount;
    delete review.taggedUsers; // or keep if you use it — but generalFeed doesn't have it

    return review;
  });

  // Return raw array — exactly like generalFeed
  res.status(200).json(formattedReviews);
});


// Assuming you import your models like this:
// const { User } = require('../models/User'); 
// const Review = require('../models/Review'); // Assuming this is your dedicated Review model

exports.deleteReview = async (req, res) => {
    try {
        const reviewId = req.params.reviewId;
        const userId = req.user?._id; 
        
        // ... (Authorization checks remain the same) ...

        // 1. Find the review (use the original ID string)
        const reviewToDelete = await Review.findOne({ _id: reviewId });

        if (!reviewToDelete) {
            return res.status(404).json({ success: false, message: 'Review not found' });
        }
        
        if (reviewToDelete.userId.toString() !== userId.toString()) {
            return res.status(403).json({ success: false, message: 'Forbidden: You can only delete your own reviews.' });
        }

        // ---------- Atomically Delete in two steps ----------

        // 2. Delete from the dedicated Review collection
        await Review.deleteOne({ _id: reviewId });

        // 3. Remove the review from the User's embedded 'reviews' array
        // 🚨 FIX: Convert the string reviewId to a Mongoose ObjectId 
        const reviewObjectId = new mongoose.Types.ObjectId(reviewId);

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                // Use the explicit ObjectId type for comparison
                $pull: { reviews: { _id: reviewObjectId } }, 
                $set: { updatedAt: new Date() }
            },
            { new: true }
        );

        if (!updatedUser) {
            console.warn(`User document not found for ID: ${userId} after review deletion.`);
        }

        return res.json({ success: true, message: 'Review deleted successfully', deletedId: reviewId });

    } catch (err) {
        // Handle case where reviewId is invalid and casting fails
        if (err instanceof mongoose.Error.CastError && err.path === '_id') {
             return res.status(400).json({ success: false, message: 'Invalid Review ID format.' });
        }
        console.error('deleteReview error →', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET single review by ID
// const { formatDistanceToNow } = require('date-fns');

exports.getReviewById = async (req, res) => {
    const { reviewId } = req.params;

    if (!reviewId || !mongoose.Types.ObjectId.isValid(reviewId)) {
        return res.status(400).json({ success: false, message: 'Valid Review ID is required.' });
    }

    try {
        const reviewDoc = await Review.findById(reviewId)
            .populate('userId', 'username userProfilePicture')
            .populate('comments.userId', 'username userProfilePicture');

        if (!reviewDoc) {
            return res.status(404).json({ success: false, message: 'Review not found.' });
        }

        // We get the raw ID before Mongoose nulls it out via populate failure
        // This is the key to fixing your 'null' userId issue
        const rawUserId = reviewDoc.populated('userId') || reviewDoc.userId;

        const r = reviewDoc.toObject();

        const formattedReview = {
            _id: r._id.toString(),
            
            // 1. Try populated ID, 2. Try raw ID from DB, 3. Fallback to null
            userId: r.userId?._id?.toString() || rawUserId?.toString() || null,
            
            // If the user doesn't exist in the Users table, populate returns null
            username: r.userId?.username || 'Unknown User',
            userProfilePicture: r.userId?.userProfilePicture || null,
            
            rating: r.rating,
            text: r.text,
            image: r.image || null,
            likes: Array.isArray(r.likes) ? r.likes.map(id => id.toString()) : [],
            
            comments: (r.comments || []).map(c => {
                // Get raw comment user ID in case population fails there too
                const rawCommentUserId = c.userId?._id || c.userId;
                
                return {
                    _id: c._id?.toString(),
                    userId: c.userId?._id?.toString() || rawCommentUserId?.toString() || null,
                    username: c.userId?.username || 'Unknown User',
                    userProfilePicture: c.userId?.userProfilePicture || null,
                    text: c.text || '',
                    createdAt: c.createdAt,
                    timeframe: c.createdAt ? formatDistanceToNow(new Date(c.createdAt), { addSuffix: true }) : 'just now'
                };
            }),
            
            createdAt: r.createdAt,
            updatedAt: r.updatedAt || r.createdAt,
            timeframe: formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })
        };

        res.status(200).json({ success: true, review: formattedReview });

    } catch (err) {
        console.error('getReviewById error →', err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
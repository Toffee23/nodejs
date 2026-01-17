const catchAsync = require('../utils/catchAsync.js');
const Notification = require('../models/notificationModel.js');
const mongoose = require('mongoose');

// Plain helper to create a notification (callable from other modules)
exports.createNotification = async (recipientId, type, message, businessId, followerId, reviewId, likerId, commenterId) => {
    try {
        if (process.env.NODE_ENV !== 'production') {
            console.log('createNotification -> recipient:', recipientId, 'type:', type, 'reviewId:', reviewId, 'likerId:', likerId, 'commenterId:', commenterId);
        }

        const recipient = mongoose.Types.ObjectId.isValid(recipientId) ? new mongoose.Types.ObjectId(recipientId) : recipientId;

        const payload = {
            recipient,
            type,
            message,
        };

        // optional fields – only set when provided
        if (businessId) payload.businessId = mongoose.Types.ObjectId.isValid(businessId)
        ? new mongoose.Types.ObjectId(businessId) : businessId;
        if (followerId) payload.followerId = mongoose.Types.ObjectId.isValid(followerId)
        ? new mongoose.Types.ObjectId(followerId) : followerId;
        if (reviewId) payload.reviewId = mongoose.Types.ObjectId.isValid(reviewId)
        ? new mongoose.Types.ObjectId(reviewId) : reviewId;
        if (likerId) payload.likerId = mongoose.Types.ObjectId.isValid(likerId)
        ? new mongoose.Types.ObjectId(likerId) : likerId;
        if (commenterId) payload.commenterId = mongoose.Types.ObjectId.isValid(commenterId)
        ? new mongoose.Types.ObjectId(commenterId) : commenterId;

        const saved = await new Notification(payload).save();
        console.log('createNotification saved:', saved._id);
        return saved;
    } catch (err) {
        console.error('createNotification error:', {
        message: err.message,
        stack: err.stack,
        recipientId, businessId, followerId, reviewId, likerId, commenterId
        });
        throw err;               // let caller decide how to respond
    }
};

exports.getNotifications = catchAsync(async (req, res) => {
  const rawUserId = req.user?._id || req.user?.id;
  if (!rawUserId) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  let userId;
  try {
    userId = mongoose.Types.ObjectId(rawUserId);
  } catch {
    userId = rawUserId; // fallback – Mongoose will cast if possible
  }

  // Build dynamic populate array based on possible refs
  const populateFields = [
    { path: 'likerId',    select: 'username userProfilePicture' },
    { path: 'followerId', select: 'username userProfilePicture' },
    { path: 'businessId', select: 'businessName' },
    { path: 'reviewId',   select: 'text rating' },
    // add more as needed: commentId, postId, etc.
  ];

  const notifications = await Notification.find({ recipient: userId })
    .sort({ createdAt: -1 })
    .populate(populateFields)
    .lean();

  if (process.env.NODE_ENV !== 'production') {
    console.log(`getNotifications -> user: ${rawUserId}, count: ${notifications.length}`);
  }

  res.status(200).json({
    success: true,
    count: notifications.length,
    notifications,
  });
});

exports.markAsRead = catchAsync(async (req, res) => {
    const { notificationId } = req.params;
    const userId = req.user._id || req.user.id;

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
        return res.status(400).json({ success: false, message: 'Invalid notification ID format.' });
    }

    const notification = await Notification.findById(notificationId);
    if (!notification) {
        return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    if (notification.recipient.toString() !== userId.toString()) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
        success: true,
        message: 'Notification marked as read.',
        notification
    });
});
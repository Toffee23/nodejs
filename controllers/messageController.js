// controllers/messageController.js
const mongoose = require('mongoose');
const Message = require('../models/messageModel.js');
const {User} = require('../models/userModel.js');
const catchAsync = require('../utils/catchAsync.js'); // your wrapper
const { getIo } = require('../utils/socketIO.js'); // we'll create this next
const { formatDistanceToNow } = require('date-fns');

exports.sendMessage = catchAsync(async (req, res) => {
  const { receiverId, text, image, name = '', size = 0 } = req.body;
  const senderId = req.user._id || req.user.id;

  // ---- Validation -------------------------------------------------
  if (!receiverId) {
    return res.status(400).json({ success: false, message: 'Receiver ID is required.' });
  }
  if (!mongoose.Types.ObjectId.isValid(receiverId)) {
    return res.status(400).json({ success: false, message: 'Invalid receiver ID.' });
  }

  // ---- Handle Image Logic ------------------------------------------
  let finalImageUrl = '';

  // Check if 'image' is a string and starts with http (Cloudinary URL)
  if (image && typeof image === 'string' && image.trim().startsWith('http')) {
    finalImageUrl = image.trim();
  }

  // Validation: Ensure we have at least Text OR Image
  if (!finalImageUrl && (!text || !text.trim())) {
     return res.status(400).json({ success: false, message: 'Message cannot be empty. Provide text or an image.' });
  }

  // ---- Check if receiver exists ------------------------------------
  const receiver = await User.findById(receiverId).select('username userProfilePicture online lastSeen');
  if (!receiver) {
    return res.status(404).json({ success: false, message: 'User not found.' });
  }

  // ---- Create message ----------------------------------------------
  const message = await Message.create({
    sender: senderId,
    receiver: receiverId,
    text: text ? text.trim() : '', // Always save text if provided
    imageUrl: finalImageUrl,       // Always save image if provided
    name: finalImageUrl ? name : '',
    size: finalImageUrl ? size : 0,
  });

  // ---- Populate sender & receiver ----------------------------------
  await message.populate('sender', 'username userProfilePicture');
  await message.populate('receiver', 'username userProfilePicture');

  // Format timeframe
  const timeframe = formatDistanceToNow(message.createdAt, { addSuffix: true });

  // ---- Prepare payload for frontend --------------------------------
  const messagePayload = {
    _id: message._id,
    sender: {
      _id: message.sender._id,
      username: message.sender.username,
      userProfilePicture: message.sender.userProfilePicture,
    },
    receiver: {
      _id: message.receiver._id,
      username: message.receiver.username,
      userProfilePicture: message.receiver.userProfilePicture,
    },
    text: message.text,
    imageUrl: message.imageUrl,
    timeframe,
    seen: message.seen,
  };

  // ---- Socket.IO Real-Time Delivery --------------------------------
  const io = getIo();
  if (io) {
    const roomName = [senderId.toString(), receiverId.toString()].sort().join('_'); 

    // Send to receiver
    io.to(`user_${receiverId}`).emit('newMessage', {
      ...messagePayload,
      isOwn: false,
    });

    // Send back to sender
    io.to(`user_${senderId}`).emit('messageSent', {
      ...messagePayload,
      isOwn: true,
    });

    io.to(roomName).emit('messageUpdate', messagePayload);
  }

  // ---- Response ----------------------------------------------------
  res.status(201).json({
    success: true,
    message: 'Message sent successfully.',
    data: {
      message: messagePayload,
    },
  });
});

exports.updateMessage = catchAsync(async (req, res) => {
  const { messageId } = req.params;
  const { newText } = req.body;
  const senderId = req.user._id || req.user.id; // Authenticated user ID

  // 1. Validate inputs
  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    return res.status(400).json({ success: false, message: 'Invalid message ID.' });
  }
  if (!newText || typeof newText !== 'string' || !newText.trim()) {
    return res.status(400).json({ success: false, message: 'New text content is required to update.' });
  }

  // 2. Find and authorize the message
  const message = await Message.findById(messageId);

  if (!message) {
    return res.status(404).json({ success: false, message: 'Message not found.' });
  }

  // Ensure the current user is the sender of the message
  if (message.sender.toString() !== senderId.toString()) {
    return res.status(403).json({ success: false, message: 'You are not authorized to edit this message.' });
  }

  // Prevent editing messages that are already deleted
  if (message.isDeleted) {
    return res.status(400).json({ success: false, message: 'Cannot edit a deleted message.' });
  }

  // 3. Update the message
  message.text = newText.trim();
  message.isEdited = true; // Flag to indicate the message has been modified
  await message.save();

  // 4. Populate for real-time update payload
  await message.populate('sender', 'username userProfilePicture');
  await message.populate('receiver', 'username userProfilePicture');

  const timeframe = formatDistanceToNow(message.createdAt, { addSuffix: true });

  const messagePayload = {
    _id: message._id,
    sender: {
      _id: message.sender._id,
      username: message.sender.username,
      userProfilePicture: message.sender.userProfilePicture,
    },
    receiver: {
      _id: message.receiver._id,
      username: message.receiver.username,
      userProfilePicture: message.receiver.userProfilePicture,
    },
    text: message.text,
    imageUrl: message.imageUrl,
    timeframe,
    seen: message.seen,
    isEdited: message.isEdited, // Include the new flag
  };

  // 5. Socket.IO Real-Time Delivery
  const io = getIo();
  if (io) {
    // Determine the room involving both sender and receiver
    const roomName = [senderId.toString(), message.receiver._id.toString()].sort().join('_');

    // Emit the update to all parties in the conversation
    io.to(roomName).emit('messageUpdated', messagePayload);
  }

  // 6. Response
  res.status(200).json({
    success: true,
    message: 'Message updated successfully.',
    data: {
      message: messagePayload,
    },
  });
});

/**
 * Controller function to allow the sender to soft-delete a message.
 * We use soft-deletion (setting isDeleted: true) for auditing purposes.
 * @route DELETE /api/messages/:messageId
 */
exports.deleteMessage = catchAsync(async (req, res) => {
  const { messageId } = req.params;
  const senderId = req.user._id || req.user.id; // Authenticated user ID

  // 1. Validate message ID
  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    return res.status(400).json({ success: false, message: 'Invalid message ID.' });
  }

  // 2. Find and authorize the message (fetch the receiver ID for Socket.IO)
  const message = await Message.findById(messageId).select('sender receiver isDeleted');

  if (!message) {
    return res.status(404).json({ success: false, message: 'Message not found.' });
  }

  // Ensure the current user is the sender of the message
  if (message.sender.toString() !== senderId.toString()) {
    return res.status(403).json({ success: false, message: 'You are not authorized to delete this message.' });
  }

  // Prevent deleting messages that are already deleted
  if (message.isDeleted) {
    return res.status(400).json({ success: false, message: 'This message has already been deleted.' });
  }

  // 3. Perform soft-delete update
  await Message.findByIdAndUpdate(messageId, { isDeleted: true, text: 'This message has been deleted.' }, { new: true });

  // 4. Socket.IO Real-Time Delivery
  const io = getIo();
  if (io) {
    // Determine the room involving both sender and receiver
    const roomName = [senderId.toString(), message.receiver.toString()].sort().join('_');

    // Emit the deletion event to all parties in the conversation
    io.to(roomName).emit('messageDeleted', {
      _id: messageId,
      deletedBy: senderId,
      // You might also send a placeholder text update here,
      // but 'messageDeleted' event is often enough for UIs to hide the message.
    });
  }

  // 5. Response
  res.status(204).json({
    success: true,
    message: 'Message deleted successfully.',
    data: null,
  });
});

exports.getMessageHistory = catchAsync(async (req, res) => {
  const { userId: otherUserId } = req.params; // e.g., /api/messages/:userId

  // Debug logging to help identify malformed requests
  if (process.env.NODE_ENV !== 'production') {
    // console.log('getMessageHistory called - params:', req.params, 'query:', req.query);
    // console.log('Authenticated user payload:', req.user);
  }

  // ---- Auth check -----------------------------------------------
  if (!req.user) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  const currentUserId = req.user._id || req.user.id || req.user?.sub || req.user?.userId;

  // ---- Validation -------------------------------------------------
  if (!otherUserId) {
    return res.status(400).json({ success: false, message: 'Other user ID is required in the path parameter.' });
  }

  // Coerce to string for robust validation (handles ObjectId objects)
  const otherUserIdStr = String(otherUserId);
  if (!mongoose.Types.ObjectId.isValid(otherUserIdStr)) {
    // if (process.env.NODE_ENV !== 'production') console.log('Invalid otherUserId:', otherUserIdStr);
    return res.status(400).json({ success: false, message: `Invalid User ID: ${otherUserIdStr}` });
  }

  // ---- Pagination (optional but recommended) ----------------------
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 30;
  const skip = (page - 1) * limit;

  // ---- Fetch messages (both directions) ----------------------------
  const messages = await Message.find({
    $or: [
      { sender: currentUserId, receiver: otherUserId },
      { sender: otherUserId, receiver: currentUserId }
    ]
  })
    .sort({ createdAt: -1 }) // newest first
    .skip(skip)
    .limit(limit)
    .populate('sender', 'username userProfilePicture')
    .populate('receiver', 'username userProfilePicture')
    .lean(); // performance boost

  // ---- Reverse to show oldest first in UI -------------------------
  const reversedMessages = messages.reverse();

  // ---- Format timeframe & add isOwn flag ---------------------------
  const formattedMessages = reversedMessages.map(msg => {
    const isOwn = msg.sender._id.toString() === currentUserId.toString();

    return {
      _id: msg._id,
      sender: {
        _id: msg.sender._id,
        username: msg.sender.username,
        userProfilePicture: msg.sender.userProfilePicture,
      },
      receiver: {
        _id: msg.receiver._id,
        username: msg.receiver.username,
        userProfilePicture: msg.receiver.userProfilePicture,
      },
      text: msg.text || '',
      type: msg.type || 'text',
      imageUrl: msg.imageUrl || '',
      name: msg.name || '',
      size: msg.size || 0,
      createdAt: msg.createdAt,
      timeframe: formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true }),
      seen: msg.seen || false,
      isOwn,
    };
  });

  // ---- Optional: Mark unread messages as delivered (if user is online) ----
  const io = getIo();
  if (io) {
    const unreadMessages = messages.filter(
      m => !m.seen && m.receiver.toString() === currentUserId.toString()
    );

    if (unreadMessages.length > 0) {
      const updatePromises = unreadMessages.map(m =>
        Message.findByIdAndUpdate(m._id, { seen: true })
      );
      await Promise.all(updatePromises);

      // Notify the sender that messages are now seen
      unreadMessages.forEach(m => {
        io.to(`user_${m.sender}`).emit('messageSeen', { messageId: m._id });
      });
    }
  }

  // ---- Response ----------------------------------------------------
  res.status(200).json({
    success: true,
    data: {
      messages: formattedMessages,
    //   pagination: {
    //     page,
    //     limit,
    //     hasMore: messages.length === limit // if we got full page, assume more exist
    //   }
    }
  });
});

exports.getChatList = catchAsync(async (req, res) => {
  // console.log('req.user:', req.user); // ← Check this in your terminal!

  // Safely extract user ID from any common JWT payload format
  const rawUserId = req.user?._id || req.user?.id || req.user?.sub || req.user?.userId;

  if (!rawUserId) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized: No user ID found in token."
    });
  }

  // Convert to string first (in case it's ObjectId object)
  const userIdStr = rawUserId.toString();

  // Validate it's a proper 24-char hex string
  if (!mongoose.Types.ObjectId.isValid(userIdStr)) {
    // console.log('Invalid ObjectId format:', userIdStr); // ← This will show you the bad ID
    return res.status(400).json({
      success: false,
      message: "Invalid User ID format."
    });
  }

  const currentUserId = new mongoose.Types.ObjectId(userIdStr);

  const chatPartners = await Message.aggregate([
    {
      $match: {
        $or: [{ sender: currentUserId }, { receiver: currentUserId }]
      }
    },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: {
          $cond: [{ $eq: ["$sender", currentUserId] }, "$receiver", "$sender"]
        },
        lastMessageDoc: { $first: "$$ROOT" }
      }
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "partner"
      }
    },
    { $unwind: "$partner" },
    {
      $project: {
        _id: "$partner._id",
        username: "$partner.username",
        userProfilePicture: "$partner.userProfilePicture",
        online: "$partner.online",
        lastSeen: "$partner.lastSeen",
        lastMessage: {
          text: "$lastMessageDoc.text",
          imageUrl: "$lastMessageDoc.imageUrl",
          type: "$lastMessageDoc.type",
          createdAt: "$lastMessageDoc.createdAt",
          timeframe: "",
          isOwn: { $eq: ["$lastMessageDoc.sender", currentUserId] },
          seen: "$lastMessageDoc.seen"
        }
      }
    },
    { $sort: { "lastMessage.createdAt": -1 } }
  ]);

  const chats = chatPartners.map(chat => ({
    ...chat,
    lastMessage: {
      ...chat.lastMessage,
      timeframe: formatDistanceToNow(new Date(chat.lastMessage.createdAt), { addSuffix: true })
    }
  }));

  res.status(200).json({
    success: true,
    count: chats.length,
    data: { chats }
  });
});
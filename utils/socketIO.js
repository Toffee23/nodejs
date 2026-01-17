// socketManager.js
const socketIo = require('socket.io');
const { Business } = require('../models/businessModel.js');
const { Message } = require('../models/messageModel.js'); // Add your Message model
const jwt = require('jsonwebtoken');
// Initialize environment variables
require('dotenv').config({ path: './.env' });

let io;
const activeUsers = new Map(); // userId → socket.id for tracking online users

const initializeSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:8000",
      methods: ["GET", "POST"]
    }
  });

  // Middleware to authenticate socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }
   
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.userId.toString();
    console.log(`User ${userId} connected`);

    // Track active user
    activeUsers.set(userId, socket.id);

    // Join personal user room for targeted emits
    socket.join(`user_${userId}`);

    // Join business-specific rooms for real-time updates
    socket.on('joinBusinessRoom', (businessId) => {
      socket.join(`business_${businessId}`);
      console.log(`User ${userId} joined business room: ${businessId}`);
    });

    // Join 1:1 chat room (client emits when opening chat)
    socket.on('joinChatRoom', (otherUserId) => {
      const roomName = [userId, otherUserId.toString()].sort().join('_');
      socket.join(roomName);
      console.log(`User ${userId} joined chat room: ${roomName}`);
    });

    // Typing indicators
    socket.on('typing', ({ to }) => {
      io.to(`user_${to}`).emit('typing', { from: userId });
    });

    socket.on('stopTyping', ({ to }) => {
      io.to(`user_${to}`).emit('stopTyping', { from: userId });
    });

    // Mark message as seen (read receipt)
    socket.on('markSeen', async ({ messageId }) => {
      await Message.findByIdAndUpdate(messageId, { seen: true });
      const message = await Message.findById(messageId);
      if (message) {
        io.to(`user_${message.sender}`).emit('messageSeen', { messageId });
      }
    });

    // Push pending (undelivered) messages on connect
    const pendingMessages = await Message.find({
      receiver: userId,
      delivered: { $ne: true } // Assuming you add 'delivered' field to Message model
    }).sort({ createdAt: 1 });

    if (pendingMessages.length > 0) {
      for (const msg of pendingMessages) {
        // Populate and format as in controller
        await msg.populate('sender', 'username userProfilePicture');
        await msg.populate('receiver', 'username userProfilePicture');
        const timeframe = formatDistanceToNow(msg.createdAt, { addSuffix: true });
        const payload = {
          _id: msg._id,
          sender: msg.sender,
          receiver: msg.receiver,
          text: msg.text,
          type: msg.type,
          url: msg.url,
          name: msg.name,
          size: msg.size,
          createdAt: msg.createdAt,
          timeframe,
          seen: msg.seen,
          isOwn: false,
        };
        socket.emit('newMessage', payload);
        await Message.findByIdAndUpdate(msg._id, { delivered: true });
      }
    }

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`User ${userId} disconnected`);
      activeUsers.delete(userId);
    });
  });

  return io;
};

const getIo = () => {
  if (!io) {
    throw new Error('Socket.IO has not been initialized. Call initializeSocket first.');
  }
  return io;
};

module.exports = { initializeSocket, getIo };
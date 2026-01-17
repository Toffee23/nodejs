// models/messageModel.js
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    // Sender of the message (ref to your User model)
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Change to your actual User model name if different (e.g., 'BusinessUser')
      required: true,
      index: true,
    },

    // Receiver of the message
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // Text content (for text messages)
    text: {
      type: String,
      trim: true,
      default: '',
    },

    // Message type: text, image, file, etc.
    type: {
      type: String,
      enum: ['text', 'image', 'file'],
      default: 'text',
    },

    // URL for image or file (stored on your server or CDN)
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },

    // Original filename (for files)
    name: {
      type: String,
      default: '',
    },

    // File size in bytes (useful for UI display)
    size: {
      type: Number,
      default: 0,
    },

    // Read receipt - whether receiver has seen the message
    seen: {
      type: Boolean,
      default: false,
    },

    // Optional: Delivery status (useful for offline users)
    delivered: {
      type: Boolean,
      default: false,
    },

    // Optional: If you want to support message deletion per user (like WhatsApp)
    deletedFor: {
      type: [mongoose.Schema.Types.ObjectId],
      default: [],
    },
    isEdited: {
      type: Boolean,
      default: false
    },
    isDeleted: {
      type: Boolean,
      default: false
    },
    // Optional: Reactions (future-proof)
    reactions: {
      type: Map,
      of: [mongoose.Schema.Types.ObjectId], // userId → reaction emoji or just count
      default: {},
    },
  },
  {
    timestamps: true, // gives you createdAt & updatedAt automatically
  }
);

// Compound index for fast querying in both directions + pagination
messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, sender: 1, createdAt: -1 });

// Virtual to easily get chat partner
messageSchema.virtual('partner').get(function () {
  // This helps in some queries, but not populated automatically
  return this.sender.toString() === this.receiver.toString() ? null : this.sender;
});

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
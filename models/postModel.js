// models/Post.js - Post Model
const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    business: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true
    },
    images: [{
        type: String // URLs to images
    }],
    likes: {
        type: Number,
        default: 0
    },
}, { timestamps: true });

postSchema.index({ business: 1, createdAt: -1 });

module.exports = mongoose.model('Post', postSchema);
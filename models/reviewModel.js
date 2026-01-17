const mongoose = require('mongoose');

const generalReviewSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, min: 1, max: 5 },  // 🆕 Stars (1-5)
    text: { type: String, required: true },
    image: String,  // Optional photo URL
    taggedUsers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],  // User IDs
    comments: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        text: String,
        image: { type: String, default: "" },
        createdAt: { type: Date, default: Date.now }
    }],
    // shareCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: Date
});

// Index for feed sorting
generalReviewSchema.index({ createdAt: -1 });

// Text index for full-text search on review text.
// Required to run queries using {$text: {$search: "..." }}
// If you want to include other fields in text search, add them here.
generalReviewSchema.index({ text: 'text' });

module.exports = mongoose.model('GeneralReview', generalReviewSchema); 
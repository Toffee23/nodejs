const mongoose = require('mongoose');

const placeSchema = new mongoose.Schema({
  placeId: { type: String, required: true, unique: true, index: true },
  name: String,

  category: { type: String, required: true },
  subcategories: [{ type: String }],
  tags: [{ type: String }],

  likedBy: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  likesCount: { 
    type: Number, 
    default: 0 
  },
  isLiked: {
    type: Boolean,
    default: false
  },

  city: String,
  formattedAddress: String,
  types: [String],
  rating: Number,
  priceLevel: Number,

  // Visuals & Google Data
  profilePicture: String,
  images: [String],
  googleReviews: [mongoose.Schema.Types.Mixed],

  // Contact
  phone: String,
  website: String,
  openingHours: [String],
  description: String,

  // Location
  // location: {
  //   type: { type: String, enum: ['Point'], default: 'Point' },
  //   coordinates: { type: [Number], index: '2dsphere' } // [lng, lat]
  // },

  // App Features
  followersCount: { type: Number, default: 0 },
  customMessage: String,
  personalReviews: [{
    userId: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5 },
    text: String,
    createdAt: { type: Date, default: Date.now }
  }],

  // ENHANCED AI/CURATED FIELDS — NOW RICH & PROFESSIONAL
  overview: {
    summary: { type: String, default: '' },
    details: { type: String, default: '' }
  },
  generalReviews: {
    rating: { type: Number, default: 0 },
    positiveFeedback: { type: String, default: '' },   // Now properly saved
    negativeFeedback: { type: String, default: '' }    // Now properly saved
  },
  pricing: {
    minPrice: { type: Number, default: 0 },
    maxPrice: { type: Number, default: 0 },
    averagePrice: { type: Number, default: 0 },
    currency: { type: String, default: 'NGN' }
  },
  lastPriceUpdate: { type: Date },
}, { timestamps: true });

// Indexes
placeSchema.index({ name: 'text', formattedAddress: 'text', description: 'text', 'overview.summary': 'text' });
placeSchema.index({ location: '2dsphere' });
placeSchema.index({ category: 1, city: 1 });
placeSchema.index({ subcategories: 1 });

module.exports = mongoose.model('Place', placeSchema);
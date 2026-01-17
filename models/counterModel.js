// models/BusinessCounter.js
const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true, default: 'business_growth' },
  fakeGrowthOffset: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('BusinessCounter', counterSchema);
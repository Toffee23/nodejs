// models/BlacklistedToken.js - Mongoose BlacklistedToken Model for logout
const mongoose = require('mongoose');

const blacklistedTokenSchema = new mongoose.Schema({
    token: {
        type: String,
        required: true,
        index: true,
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expireAfterSeconds: 0 },
    },
});

module.exports = mongoose.model('BlacklistedToken', blacklistedTokenSchema);
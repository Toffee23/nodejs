
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { User } = require('../models/userModel.js');
const BlacklistedToken = require('../models/blackListedToken.js');

const authMiddleware = async (req, res, next) => {
    try {
        // Extract token from Authorization header
        const token = req.header('Authorization')?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded.id) {
            return res.status(401).json({ success: false, message: 'Invalid token: Missing user ID' });
        }

        // Ensure mongoose connection is established before running DB queries.
        // If not connected, return a 503 (service unavailable) with helpful message
        const connState = mongoose.connection.readyState; // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
        if (connState !== 1) {
            console.error('Auth Error: mongoose not connected (readyState=' + connState + ').');
            return res.status(503).json({ success: false, message: 'Service temporarily unavailable (DB not connected). Please try again shortly.' });
        }

        // Check if token is blacklisted
        const blacklisted = await BlacklistedToken.findOne({ token }).lean();
        if (blacklisted) {
            return res.status(401).json({ success: false, message: 'Token has been revoked' });
        }

        // Fetch full user from database
        const user = await User.findById(decoded.id).lean();
        if (!user) {
            return res.status(401).json({ success: false, message: 'User not found' });
        }

        // Attach full user to req.user and ensure id is available
        req.user = {
            ...user,
            id: user._id.toString() // Add string id for compatibility
        };
        next();
    } catch (error) {
        // Log stack to help diagnose buffering/connection issues
        console.error('Auth Error:', error && error.message ? error.message : error, error && error.stack ? error.stack : '');
        // If it's a mongoose network/timeout error, surface 503
        if (error && (error.name === 'MongooseServerSelectionError' || /buffering timed out/i.test(error.message || ''))) {
            return res.status(503).json({ success: false, message: 'Service temporarily unavailable (DB connection issue).' });
        }
        return res.status(401).json({ success: false, message: 'Invalid token' });
    }
};

module.exports = authMiddleware;


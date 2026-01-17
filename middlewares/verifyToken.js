const jwt = require('jsonwebtoken');
const { User } = require('../models/userModel.js');

const verifyToken = async (req, res, next) => {
    let token = null;

    // 1. Check Authorization header
    const authHeader = req.headers.authorization;
    console.log('Authorization Header:', authHeader); // Debug
    console.log('Cookies:', req.cookies); // Debug
    if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1];
    }

    // 2. Fallback: Check cookies
    if (!token && req.cookies?.Authorization?.startsWith('Bearer ')) {
        token = req.cookies.Authorization.split(' ')[1];
    }

    if (!token) {
        console.log('No token provided in request');
        return res.status(401).json({ success: false, message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('Decoded JWT:', decoded);
        
        // Fetch user from database to get accountType and other details
        const user = await User.findById(decoded.id || decoded.userId).lean();
        if (!user) {
            return res.status(401).json({ success: false, message: 'User not found' });
        }
        
        req.user = {
            _id: user._id,
            id: user._id.toString(),
            role: decoded.role || 'user',
            email: user.email,
            username: user.username,
            accountType: user.accountType
        };
        next();
    } catch (err) {
        console.error('JWT verification failed:', err);
        return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
};

module.exports = verifyToken;
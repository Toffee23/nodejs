const authorizeRoles = (req, res, next) => {
    try {
        // Check if user is logged in and has the required role
        if (!req.user || !req.user._id || !req.user.role) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized: Missing user data in request.",
        });
        }
        const loggedInUserId = req.user._id.toString();
        const targetUserId = req.params.userId;

        if (req.user.role === "admin" || loggedInUserId === targetUserId.toString()) {
            return next();
        }

        return res.status(403).json({
            success: false,
            message: "Access denied. You can only access your own account or must be an admin.",
        });
    } catch (error) {
            console.error("Authorization error:", error);
            return res.status(500).json({
            success: false,
            message: "Internal server error in authorization.",
        });
    }
};

module.exports = authorizeRoles;
// services/userService.js
const User = require('../models/users.model.js');

exports.createUser = async (userData) => {
    return await User.create(userData);
};

exports.findUserByEmail = async (email) => {
    return await User.findOne({ email }).select('+password'); // Select password to check during login
};

exports.findUserById = async (id) => {
    return await User.findById(id);
};

exports.updateUser = async (id, data) => {
    // Ensure sensitive fields like password are not updated here
    // Use authController for password updates
    return await User.findByIdAndUpdate(id, data, {
        new: true, // Return the modified document
        runValidators: true // Run schema validators on update
    });
};

exports.deleteUser = async (id) => {
    // Implement soft delete (set active to false)
    return await User.findByIdAndUpdate(id, { active: false });
};

// Find user by password reset token (hashed version)
exports.findUserByPasswordResetToken = async (hashedToken) => {
    return await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: { $gt: Date.now() } // Check if token is not expired
    });
};

// Save an updated user document (used for password reset, where token fields are updated)
exports.saveUser = async (user) => {
    return await user.save({ validateBeforeSave: false }); // Skip validation if only non-schema-defined fields are updated
};

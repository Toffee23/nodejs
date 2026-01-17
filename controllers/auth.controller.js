// controllers/authController.js
const {User} = require('../models/userModel.js');
const {Business} = require('../models/businessModel.js');
const ApiError = require('../utils/ApiError.js');
const catchAsync = require('../utils/catchAsync.js');
const { sendVerificationEmail, sendForgotPasswordCode } = require('../utils/email.js');
const {signToken, verifyToken} = require('../middlewares/jwt.js')
const BlacklistedToken = require('../models/blackListedToken.js');
const { BUSINESS_CATEGORIES } = require('../models/userModel.js');
const mongoose = require('mongoose');


const validateSignup = (email, username, fullname, phoneNumber, password) => {
    const errors = [];
    
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    const fullnameRegex = /^[a-zA-Z\s\-'’]+$/;
    // const phoneRegex = /^[\+]?[0-9]{11}$/;

    if (!emailRegex.test(email)) errors.push({ field: 'email', message: 'Invalid email format' });
    if (!usernameRegex.test(username)) errors.push({ field: 'username', message: 'Username can only contain letters, numbers, and underscores' });
    if (!fullnameRegex.test(fullname)) errors.push({ field: 'fullname', message: 'Fullname can only contain letters, numbers, and underscores' });
    if (!password || password.length < 8) errors.push({ field: 'password', message: 'Password must be at least 8 characters long' });
    // if (!phoneRegex.test(phoneNumber)) errors.push({ field: 'phoneNumber', message: 'Invalid phone number format' });

    if (errors.length > 0) {
        const error = new Error('Validation failed');
        error.validationErrors = errors;
        throw error;
    }
};

// DELETE /api/users/me/delete-account  (or /api/users/delete-data)
exports.deleteAccount = catchAsync(async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user._id;

    const user = await User.findById(userId).session(session);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    // Require password
    const { email, password } = req.body;
    if(!email) {
        return res.status(404).json({
            success: false,
            message: "No user found with the inputted email."
        })
    }
    if (!password || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password.',
      });
    }

    // Delete related data first (to avoid orphan references)
    await Post.deleteMany({ author: userId }, { session });
    await Review.deleteMany({ author: userId }, { session });
    // Delete other related collections as needed...

    // Finally delete the user
    await User.findByIdAndDelete(userId).session(session);

    await session.commitTransaction();

    res.status(200).json({
      success: true,
      message: 'Your account and all associated data have been permanently deleted.',
    });

  } catch (error) {
    await session.abortTransaction();
    return next(error);
  } finally {
    session.endSession();
  }
});
// User Signup
exports.signup = catchAsync(async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { email, password, username, fullname, phoneNumber, bio = '' } = req.body;

    // 1. Validate input (throws if invalid)
    validateSignup(email, username, fullname, phoneNumber, password);

    // 2. Check for existing email or username
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    }).session(session);

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email or username already in use.',
      });
    }

    // 3. Create new user
    const user = new User({
      email,
      password, // make sure this is hashed in a pre('save') hook!
      username,
      fullname,
      phoneNumber,
      bio: bio.trim(),
      posts: [],
      reviews: [],
    });

    // 4. Generate verification code
    const verificationCode = user.generateEmailVerificationCode();

    // 5. Save user inside transaction
    await user.save({ session });

    // 6. Send verification email (will throw if fails)
    await sendVerificationEmail(email, username, verificationCode);

    // 7. Commit transaction
    await session.commitTransaction();

    // 8. Success response (don't send sensitive fields)
    res.status(201).json({
      success: true,
      message: 'Account created! Please check your email to verify your account.',
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        fullname: user.fullname,
        phoneNumber: user.phoneNumber,
        bio: user.bio,
        isEmailVerified: user.isEmailVerified,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
        // Rollback on any error
        await session.abortTransaction();

        // Handle custom validation errors (from validateSignup)
        if (error && error.validationErrors && Array.isArray(error.validationErrors)) {
            const msgs = error.validationErrors.map(e => e.message).filter(Boolean);
            const combined = msgs.length ? `Validation failed: ${msgs.join('; ')}` : 'Validation failed';
            return res.status(400).json({
                success: false,
                message: combined,
                errors: error.validationErrors,
            });
        }

        // Handle Mongoose validation errors with field-level causes
        if (error && error.name === 'ValidationError') {
            const details = Object.keys(error.errors || {}).map((field) => {
                const err = error.errors[field];
                return {
                    field: err.path || field,
                    message: err.message,
                    kind: err.kind || null,
                    value: err.value === undefined ? null : err.value,
                };
            });
            const msgs = details.map(d => d.message).filter(Boolean);
            const combined = msgs.length ? `Validation failed: ${msgs.join('; ')}` : 'Validation failed';

            return res.status(400).json({
                success: false,
                message: combined,
                errors: details,
            });
        }

        // Handle duplicate key errors (e.g., unique email/username)
        if (error && (error.code === 11000 || error.code === 11001)) {
            const keyObj = error.keyValue || {};
            const details = Object.keys(keyObj).map((k) => ({
                field: k,
                value: keyObj[k],
                message: `${k} already exists`,
            }));

            return res.status(409).json({
                success: false,
                message: 'Duplicate field value',
                errors: details,
            });
        }

        // Forward other errors to the global error handler
        return next(error);
  } finally {
    session.endSession();
  }
});

// Verify Email
exports.verifyEmail = catchAsync(async (req, res, next) => {
    const { email, code } = req.body;

    const user = await User.findOne({ email }).select("+emailVerificationCode +emailVerificationExpires +isEmailVerified +accountType");
    if (!user) {
        return res.status(400).json({ success: false, message: 'User not found' });
    }

    if (user.isEmailVerified) {
        return next(new ApiError("You are already verified!", 400));
    }

    if (!user.verifyEmailCode(code)) {
        return res.status(400).json({ success: false, message: 'Invalid or expired code' });
    }

    if (!user.emailVerificationCode || !user.emailVerificationExpires) {
        return next(new ApiError("No verification code found or something is wrong.", 400));
    }

    // Check if code is expired
    if (Date.now() > user.emailVerificationExpires) {
        return next(new ApiError("The code has expired, please request a new one!", 400));
    }

    user.isEmailVerified = true;
    user.clearVerificationCode();
    await user.save();

    const token = signToken(user._id);

    // Build the user response object conditionally
    const userResponse = {
        id: user._id,
        email: user.email,
        username: user.username,
        phoneNumber: user.phoneNumber,
        accountType: user.accountType,
        isEmailVerified: user.isEmailVerified,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt
        // profileCompleteness: user.profileCompleteness,
    };

    if (user.accountType === 'Business') {
        userResponse.categories = user.categories;
    } else if (user.accountType === 'Personal') {
        userResponse.tags = user.tags;
    }

    res.json({
        success: true,
        message: 'Email verified successfully.',
        user: userResponse,
        token,
    });
});

// User Login
exports.login = catchAsync(async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findByEmailWithPassword(email);
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // console.log('Raw user:', user.toJSON());

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        if (!user.isEmailVerified) {
            return res.status(401).json({ success: false, message: 'Please verify your email first' });
        }

        if (!user.isActive) {
            return res.status(401).json({ success: false, message: 'Account is inactive' });
        }

        // Update lastLoginAt without running full document validation
        // (some user documents may contain malformed embedded subdocs that would fail validation)
        await User.findByIdAndUpdate(
            user._id,
            { $set: { lastLoginAt: new Date() } },
            { new: true, runValidators: false }
        );

        const userResponse = {
            id: user._id,
            email: user.email,
            username: user.username,
            fullname: user.fullname,
            phoneNumber: user.phoneNumber,
            accountType: user.accountType,
            bio: user.bio,
            userProfilePicture: user.userProfilePicture,
            isEmailVerified: user.isEmailVerified,
            isActive: user.isActive,
            lastLoginAt: user.lastLoginAt,
            profileCompleteness: user.profileCompleteness,
            followersCount: user.followers?.length || 0,  
            followingCount: user.following?.length || 0
        };

        let businessData = null;    
        if (user.accountType === 'Business') {
            const business = await Business.findOne({ owner: user._id }).lean();
            if (business) {
                businessData = {
                    _id: business._id,
                    businessName: business.businessName,
                    owner: business.owner,
                    description: business.description,
                    location: business.location,
                    category: business.category,
                    tags: business.tags,
                    accountType: user.accountType,
                    isBusinessVerified: business.isBusinessVerified,
                    rating: business.rating || 0,
                    reviewsCount: business.reviewsCount || 0,
                    openHours: business.openHours || '',
                    businessProfilePicture: business.businessProfilePicture || '',
                    followers: business.followers || 0,
                    likes: business.likes || [],
                    views: business.views || 0,
                    visitedBy: business.visitedBy || [],
                    createdAt: business.createdAt,
                    updatedAt: business.updatedAt,
                    __v: business.__v
                };
            }
            // userResponse.categories = user.categories;
        } else if (user.accountType === 'Personal') {
            userResponse.tags = user.tags;
        }

        const token = signToken(user._id);
        res.json({
            success: true,
            message: 'Login successful.',
            user: {
                ...userResponse,
                ...(businessData !== null ? { business: businessData } : {})
            },
            token
        });
    } catch (error) {
        // Handle Mongoose validation errors
        if (error && error.name === 'ValidationError') {
            const details = Object.keys(error.errors || {}).map((field) => {
                const err = error.errors[field];
                return {
                    field: err.path || field,
                    message: err.message,
                    kind: err.kind || null,
                };
            });

            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: details,
            });
        }

        // Handle duplicate key errors
        if (error && (error.code === 11000 || error.code === 11001)) {
            const keyObj = error.keyValue || {};
            const details = Object.keys(keyObj).map((k) => ({
                field: k,
                value: keyObj[k],
                message: `${k} already exists`,
            }));

            return res.status(409).json({
                success: false,
                message: 'Duplicate field value',
                errors: details,
            });
        }

        // Known auth messages - keep status codes specific
        const authMessages = ['Invalid credentials', 'Please verify your email first', 'Account is inactive'];
        if (error && authMessages.includes(error.message)) {
            const status = error.message === 'Invalid credentials' ? 401 : 403;
            return res.status(status).json({ success: false, message: error.message });
        }

        // Fallback - unexpected errors
        return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
    }
});

// User Logout
exports.logout = async (req, res) => {
    try {
        // Extract token from Authorization header
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ success: false, message: 'jwt must be provided' });
        }
        
        const decoded = verifyToken(token);
        const expiryDate = new Date(decoded.exp * 1000);

        await new BlacklistedToken({ token, expiresAt: expiryDate }).save();

        res.json({ success: true, message: 'Logged out successfully.' });
    } catch (error) {
    res.status(400).json({ success: false, message: error.message });
    }
};


exports.resendVerificationCode = catchAsync(async (req, res, next) => {
    console.log('Request received for resendVerificationCode, Body:', req.body);
    const { email } = req.body;

    if (!email) {
        return next(new ApiError("Email is required", 400));
    }

    const user = await User.findOne({ email });
    if (!user) {
        return next(new ApiError("User does not exist!", 404));
    }

    if (user.isEmailVerified) {
        return next(new ApiError("You are already verified!", 400));
    }

    const code = user.generateEmailVerificationCode();
    console.log('Generated code:', code);
    await user.save({ validateBeforeSave: false });
    console.log('User saved successfully');

    try {
        await sendVerificationEmail(email, user.username, code);
        console.log('Email sent to:', email);
    } catch (emailError) {
        console.error('Email sending error:', emailError.message);
        return next(new ApiError('Failed to send verification email', 500));
    }

    res.status(201).json({
        success: true,
        message: 'A 6-digit verification code has been sent to your email.',
    });
});




// Change Password (for authenticated users)
exports.changePassword = catchAsync(async (req, res, next) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id).select('+password');

        const isMatch = await user.comparePassword(oldPassword);
        if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid old password' });
        }

        user.password = newPassword;
        await user.save();

        res.json({ success: true, message: 'Password updated successfully.' });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

exports.getUserDetails = catchAsync(async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found!' });
        }
        res.json({ success: true, user });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
})


// Send Forgot Password Code 
exports.forgotPassword = catchAsync(async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
        return res.status(400).json({ success: false, message: 'Email not found' });
        }

        const code = user.generatePasswordResetCode();
        await user.save();
        await sendForgotPasswordCode(email, code, 'Password Reset Code');

        res.json({ success: true, message: 'Password reset code sent to your email.' });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
})

    

exports.verifyForgotPasswordCode = catchAsync(async (req, res, next) => {
    try {
        const { email, code } = req.body;

        const user = await User.findOne({ email }).select('+passwordResetCode +passwordResetExpires');
        if (!user) {
            return res.status(400).json({ success: false, message: 'User not found' });
        }

        if (!user.verifyPasswordResetCode(code)) {
            return res.status(400).json({ success: false, message: 'Invalid or expired code' });
        }

        res.json({ success: true, message: 'Code verified. You can now reset your password.' });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});



// Verify Forgot Password Code and Reset Password 
exports.resetPassword = catchAsync(async (req, res) => {
    try {
        const { email, code, newPassword } = req.body;

        const user = await User.findOne({ email }).select('+passwordResetCode +passwordResetExpires +password');
        if (!user) {
        return res.status(400).json({ success: false, message: 'User not found' });
        }

        if (!user.verifyPasswordResetCode(code)) {
        return res.status(400).json({ success: false, message: 'Invalid or expired code' });
        }

        user.password = newPassword;
        user.clearPasswordResetCode();
        await user.save();

        res.json({ success: true, message: 'Password reset successful.' });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});


exports.updateInterests = catchAsync(async (req, res, next) => {
    const { interests } = req.body;
    const userId = req.user._id; // From protect middleware

    const user = await User.findById(userId);
    if (!user) {
        return next(new ApiError('User not found', 404));
    }

    if (user.accountType !== 'personal') {
        return next(new ApiError('This endpoint is only for personal accounts', 403));
}

    // Validate interests
    const validInterests = ['Trending Food Spots', 'Drinks & Nightlife', 'Hotels', 'Lodges & Shorlets', 'Outdoor & Activities'];
    interests.forEach(interest => {
        if (!validInterests.includes(interest)) {
        return next(new ApiError(`Invalid interest: ${interest}`, 400));
        }
    });

    user.interests = interests;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
        success: true,
        message: 'Interests updated successfully',
        interests: user.interests,
    });
});

exports.setAccountType = catchAsync(async (req, res, next) => {
    try {
        const { id, accountType } = req.body;

        // Validate input
        if (!id || !accountType) {
            return res.status(400).json({ success: false, message: 'User ID and accountType are required.' });
        }

        // Validate accountType
        const validAccountTypes = ['Personal', 'Business'];
        if (!validAccountTypes.includes(accountType)) {
            return res.status(400).json({ success: false, message: 'Invalid accountType. Must be "Personal" or "Business".' });
        }

        // Validate ObjectId
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: 'Invalid user ID format.' });
        }

        // Check if user exists
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        // Optional: Authorization check (e.g., only allow admins or the user themselves)
        // Assumes req.user is set by auth middleware
        if (!req.user || !req.user.id) {
            return res.status(403).json({ success: false, message: 'Unauthorized: You can only update your own account or must be an admin.' });
        }

        // Update accountType and handle related fields
        user.accountType = accountType;
        // if (accountType === 'Personal') {
        //     user.business = null; // Ensure business is null for Personal
        //     user.categories = []; // Clear categories
        //     user.tags = user.tags || []; // Ensure tags exist, but don't validate here
        // } else if (accountType === 'Business') {
        //     user.business = user.business || []; // Ensure business is an array
        //     user.categories = user.categories || []; // Ensure categories exist
        //     user.tags = []; // Clear tags
        // }

        if (accountType === 'Business') {
            if (user.business === null || user.business === undefined) {
                user.business = [];
            }
        } else if (accountType === 'Personal') {
             // For Personal, ensure it's explicitly null or an empty array
             user.business = []; // Or set to null if you prefer the schema default to handle it
        }


        await user.save();

        // Return updated user data
        const userResponse = {
            id: user._id,
            email: user.email,
            username: user.username,
            accountType: user.accountType,
            isEmailVerified: user.isEmailVerified,
            business: user.business
        };

        res.status(200).json({
            success: true,
            message: 'Account type updated successfully.',
            user: userResponse
        });
    } catch (error) {
        console.error('Error in setAccountType:', error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                details: Object.values(error.errors).map(err => err.message)
            });
        }
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});


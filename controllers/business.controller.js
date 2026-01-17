// controllers/authController.js
const {Business} = require('../models/businessModel.js');
const {User} = require('../models/userModel.js');
const Place = require('../models/placeModel.js')
const Tip = require('../models/tipModel.js')
const catchAsync = require('../utils/catchAsync.js');
// const upload = require('../utils/upload.js')
const {uploadToCloudinary} = require('../utils/imageUpload.js');
const ApiError = require('../utils/ApiError.js');
const DatauriParser = require('datauri/parser'); // For converting buffer to data URI
const path = require('path');
const { BUSINESS_CATEGORIES, PERSONAL_TAGS } = require('../models/businessModel.js');
const mongoose = require('mongoose');
const { createNotification } = require('../controllers/notificationController.js')
const { getIo } = require('../utils/socketIO.js');
const agenda = require('../utils/agenda.js')
const BusinessCounter = require('../models/counterModel.js')

exports.getBusinessCount = async (req, res) => {
  try {
    const [businessCount, placeCount, counter] = await Promise.all([
      Business.countDocuments(),
      Place.countDocuments(),
      BusinessCounter.findById('business_growth')
    ]);

    const total = businessCount + placeCount + (counter?.fakeGrowthOffset || 0);

    res.json({
      totalBusinesses: total,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch stats' });
  }
};


exports.getBusinessProfile = catchAsync(async (req, res) => {
    try {
        const business = await Business.findById(req.params.id);
        if (!business || business.accountType !== 'Business') {
            return res.status(400).json({ success: false, message: 'Invalid business' });
        }

        // Increment views
        business.views += 1;

        // Add to visitedBy if not already (unique visitors)
        if (!business.visitedBy.includes(req.user._id)) {
            business.visitedBy.push(req.user._id);
        }

        await business.save();

        res.json({ success: true, user: business });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
})


// Business Profile
exports.getMyBusinessProfile = catchAsync(async (req, res) => {
    try {
        // Ensure the user is authenticated and has a business account
        if (!req.user || !req.user._id || !req.user.id) {
            return res.status(401).json({ success: false, message: 'Unauthorized: User not authenticated.' });
        }
        if (req.user.accountType !== 'Business') {
            return res.status(400).json({ success: false, message: 'Only business users can access this' });
        }

        // Fetch the associated business profile
        const business = await Business.findOne({ owner: req.user._id }).lean();
        if (!business) {
            return res.status(404).json({ success: false, message: 'Business profile not found' });
        }

        // Map business fields to match desired structure (e.g., location -> address, tags -> tag, businessProfilePicture -> profilePicture)
        const businessData = {
            businessName: business.businessName,
            address: business.location || '',
            description: business.description || '',
            rating: business.rating || 0,
            reviewsCount: business.reviewsCount || 0,
            category: business.category || '',
            tag: business.tags || [],  // Note: 'tag' as singular array per desired response
            owner: req.user._id.toString(),  // Use user ID as owner
            openHours: business.openHours || '',
            profilePicture: business.businessProfilePicture || '',
            followers: business.followers || 0,
            likes: Array.isArray(business.likes) ? business.likes.length : 0  // Count likes if it's an array
        };

        // Construct user response with basic fields + business
        const userResponse = {
            id: req.user._id.toString(),
            email: req.user.email,
            username: req.user.username,
            phoneNumber: req.user.phoneNumber,
            accountType: req.user.accountType,
            isEmailVerified: req.user.isEmailVerified,
            // isActive: req.user.isActive,
            // lastLoginAt: req.user.lastLoginAt,
            // profileCompleteness: req.user.profileCompleteness || 0,
            business: businessData
        };

        res.json({
            success: true,
            message: 'Success',
            user: userResponse
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });  // Use 500 for server errors
    }
});

exports.uploadVideo = catchAsync(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No video file provided.' });
  }

  const result = await uploadToCloudinary(req.file);

  // Helper function to format duration in seconds into human-readable format
  const formatDuration = (seconds) => {
    if (!seconds || typeof seconds !== 'number') return null;

    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const parts = [];
    if (hrs > 0) parts.push(`${hrs}h`);
    if (mins > 0 || hrs > 0) parts.push(`${mins}m`); // show minutes even if 0 when hours exist
    parts.push(`${secs}s`);

    return parts.join(' ');
  };

  const durationFormatted = formatDuration(result.duration);

  res.status(200).json({
    success: true,
    message: 'Video uploaded successfully',
    videoUrl: result.secure_url,
    // publicId: result.public_id,
    // duration: result.duration || null, // raw seconds (e.g., 202.007075)
    duration: durationFormatted, // e.g., "3m 22s" or "1h 5m 30s"
    format: result.format,
  });
});

// Upload single document (PDF, Word, Excel, etc.)
exports.uploadDocument = catchAsync(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No document file provided.' });
  }

  const result = await uploadToCloudinary(req.file);

  res.status(200).json({
    success: true,
    message: 'Document uploaded successfully',
    documentUrl: result.secure_url,
    publicId: result.public_id,
    format: result.format,
    resourceType: result.resource_type, // usually 'raw' for documents
  });
});

exports.uploadImage = catchAsync(async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No image file provided.' });
    }

    let image = '';
    if (req.file) {
        const parser = new DatauriParser();
        const dataUri = parser.format(path.extname(req.file.originalname).toString(), req.file.buffer);
        const result = await uploadToCloudinary(req.file);
        image = result.secure_url;
    }

    res.status(200).json({
        success: true,
        message: 'Image uploaded successfully',
        imageUrl: image
    });
});

exports.uploadImages = catchAsync(async (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ 
            success: false, 
            message: 'No image files provided.' 
        });
    }

    const uploadedUrls = [];

    for (const file of req.files) {
        const result = await uploadToCloudinary(file); 
        
        uploadedUrls.push(result.secure_url);
    }

    res.status(200).json({
        success: true,
        message: `${uploadedUrls.length} images uploaded successfully`,
        imageUrls: uploadedUrls 
    });
});

exports.uploadFile = catchAsync(async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file provided.' });
        }

        // Upload file to Cloudinary
        let file = '';
        if (req.file) {
            const parser = new DatauriParser();
            const dataUri = parser.format(path.extname(req.file.originalname).toString(), req.file.buffer);
            const result = await uploadToCloudinary(req.file);
            file = result.secure_url;
        }

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully',
            fileUrl: file,
            // publicId: result.public_id, // Optional: Include public_id for reference
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

exports.uploadFiles = catchAsync(async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, message: 'No files provided.' });
        }

        // Process each file upload to Cloudinary
        const uploadResults = await Promise.all(
            req.files.map(async (file) => {
                const result = await exports.uploadToCloudinary(file);
                return {
                    fileUrl: result.secure_url,
                    publicId: result.public_id,
                    originalName: file.originalname,
                };
            })
        );

        res.status(200).json({
            success: true,
            message: 'Files uploaded successfully',
            files: uploadResults, // Array of { fileUrl, publicId, originalName }
        });
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

// const BUSINESS_CATEGORIES = {
//   "FOOD & DINING": [
//     "Traditional Nigerian Kitchens (Buka)",
//     "Breakfast & Brunch",
//     "Restaurants & Eateries",
//     "Street Food & Night Bites",
//     "Quick Bites & Snacks",
//     "Fine Dining",
//     "Romantic Dining",
//     "Buffet & Lounge Dining",
//     "Fast Food & Takeout",
//     "Cafés & Coffee Shops",
//     "Burger, Wrap & Sandwich Spots",
//     "BBQ & Grill Houses",
//     "Spicy Food Spots",
//     "Late-Night Takeout",
//     "Suya & Grills",
//     "Bakery & Pastry Shops",
//     "Brunch & Chill Cafés",
//     "All-You-Can-Eat Buffets",
//     "Shawarma & Grill Snacks",
//     "Seafood Restaurants",
//     "Asian & Fusion Cuisine",
//     "Coastal & Seafood Flavors"
//   ],
//   "SHOPPING & FASHION": [
//     "Malls & Shopping Centers",
//     "Boutiques & Fashion Stores",
//     "Electronics & Tech Stores",
//     "Home & Furniture",
//     "Books & Stationery",
//     "Sports & Outdoor Gear",
//     "Cosmetics & Personal Care",
//     "Travel & Luggage",
//     "Designer & Luxury Fashion",
//     "Jewelry & Watches"
//   ],
//   "SOCIAL & OUTINGS": [
//     "Family Fun Spots",
//     "Adventure & Thrill Parks",
//     "Events & Festivals",
//     "Beach & Waterfront Activities",
//     "Karaoke & Open Mic Nights",
//     "Cinemas & Movie Experiences",
//     "Food & Culinary Experiences",
//     "Live Music & Concerts",
//     "Wellness & Chill Spots",
//     "Creative Hobby Classes",
//     "Urban & Extreme Sports",
//     "Gaming & Esports Arenas",
//     "Culture & Heritage Sites",
//     "Fishing & Water Activities",
//     "Fitness & Wellness Festivals",
//     "Art Galleries & Creative Spaces",
//     "Camping & Glamping",
//     "Food & Drink Festivals"
//   ],
//   "HOTELS & STAYS": [
//     "Budget Shortlets",
//     "Airbnb & Short-Term Rentals",
//     "Serviced Shortlets",
//     "VIP & Luxury Shortlets",
//     "Beachfront Villas",
//     "Serviced Apartments",
//     "Couple-Friendly Stays",
//     "Family-Friendly Shortlets",
//     "Long-Term Rentals"
//   ],
//   "SERVICES & CAR RENTALS": [
//     "Car Rentals",
//     "Catering & Food Services",
//     "Delivery & Logistics",
//     "Beauty & Grooming",
//     "Event Equipment Rentals",
//     "DJ & Entertainment",
//     "Security & Bodyguard Services",
//     "Photography & Videography",
//     "Domestic Help & Errands",
//     "Technical Fixers & Handymen",
//     "Party Supplies & Rentals",
//     "Car Wash & Auto Care",
//     "Home Cleaning & Helpers"
//   ],
//   "NIGHTLIFE & HOTSPOTS": [
//     "Nightclubs & Party Hubs",
//     "Bars & Lounges",
//     "VIP Lounges",
//     "Live Music Venues",
//     "Festivals & Night Events",
//     "Rooftop & Open-Air Spots",
//     "Themed Party Venues",
//     "Cocktail & Mixology Bars",
//     "Late-Night Food Spots",
//     "Karaoke & Open Mics",
//     "Arcades & Fun Hubs"
//   ]
// };

// List of valid category keys for quick lookup and error messages
const ALLOWED_CATEGORY_KEYS = Object.keys(BUSINESS_CATEGORIES);

exports.addBusiness = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1. Authenticate user
    const userId = req.user?._id || req.user?.id;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Invalid or missing user authentication.",
      });
    }

    const user = await User.findById(userId).session(session);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // 2. One business per user
    const existingBusiness = await Business.findOne({ owner: user._id }).session(session);
    if (existingBusiness) {
      return res.status(400).json({
        success: false,
        message: "You already have a registered business. Only one business per account is allowed.",
      });
    }

    // 3. Extract body
    const { businessName, location, description, category, tags, businessProfilePicture } = req.body;

    // 4. Required fields
    if (!businessName?.trim() || !location?.trim() || !description?.trim() || !category) {
      return res.status(400).json({
        success: false,
        message: "businessName, location, description, businessProfilePicture, and category are required.",
      });
    }

    // 5. Validate category exactly
    if (!ALLOWED_CATEGORY_KEYS.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category: "${category}". Must be exactly one of: ${ALLOWED_CATEGORY_KEYS.join(", ")}`,
      });
    }

    // 6. Validate tags
    let validatedTags = [];

    if (tags) {
      if (!Array.isArray(tags)) {
        return res.status(400).json({
          success: false,
          message: "tags must be an array of strings.",
        });
      }

      // Clean and deduplicate tags
      const cleanedTags = [...new Set(
        tags
          .map(t => typeof t === "string" ? t.trim() : "")
          .filter(Boolean)
      )];

      const allowedTagsForCategory = BUSINESS_CATEGORIES[category];
      const invalidTags = cleanedTags.filter(tag => !allowedTagsForCategory.includes(tag));

      if (invalidTags.length > 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid tags for "${category}": "${invalidTags.join('", "')}". `
                + `Allowed tags are: ${allowedTagsForCategory.join(", ")}`,
        });
      }

      validatedTags = cleanedTags;
    }

    // 7. Create business
    const newBusiness = await Business.create([{
      businessName: businessName.trim(),
      location: location.trim(),
      description: description.trim(),
      category,
      tags: validatedTags,
      owner: user._id,
      businessProfilePicture: businessProfilePicture || '',
    //   isBusinessVerified: false,
    }], { session });

        // 8. Create a Place record so this business appears in place/category queries
        const createdBusiness = newBusiness[0];
        try {
            await Place.create([{
                placeId: createdBusiness._id.toString(),
                name: createdBusiness.businessName,
                category: createdBusiness.category,
                // copy some useful fields over; keep defaults for counts/rating
                businessProfilePicture: createdBusiness.businessProfilePicture || '',
                description: createdBusiness.description || '',
                subcategories: createdBusiness.tags || [],
                tags: createdBusiness.tags || [],
                // store the textual location in `city` when geo coordinates are not provided
                city: location.trim(),
                images: createdBusiness.businessProfilePicture ? [createdBusiness.businessProfilePicture] : [],
            }], { session });
        } catch (placeErr) {
            // If creating the Place fails, abort transaction and report error
            await session.abortTransaction();
            console.error('Failed to create Place for new Business:', placeErr);
            return res.status(500).json({ success: false, message: 'Failed to create place record for business' });
        }

        // 9. Update user
        user.business = [{ businessId: createdBusiness._id }];
        user.accountType = "Business";
        await user.save({ session });

    // 9. Commit
    await session.commitTransaction();

    // 10. Optional: Schedule growth boost (if you have agenda configured)
    // await agenda.schedule("in 24 hours", "apply business growth boost", { businessId: newBusiness[0]._id });

    return res.status(201).json({
      success: true,
      message: "Business created successfully!",
      business: newBusiness[0],
    });

  } catch (error) {
    await session.abortTransaction();
    console.error("addBusiness error:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while creating the business. Please try again later.",
    });
  } finally {
    session.endSession();
  }
};

exports.deleteBusiness = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { businessId } = req.params;
    const userId = req.user?._id || req.user?.id;

    // Validate inputs
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!businessId || !mongoose.Types.ObjectId.isValid(businessId)) {
      return res.status(400).json({ success: false, message: 'Invalid business ID' });
    }

    // 1. Find the business and verify ownership
    const business = await Business.findOne({
      _id: businessId,
      owner: userId
    }).session(session);

    if (!business) {
      return res.status(404).json({
        success: false,
        message: 'Business not found or only a business owner have permission to delete his/her business'
      });
    }

    // Store the full business doc for response
    const deletedBusinessDoc = { ...business.toObject() };

    // 2. Delete the associated Place record (for discovery)
    const placeDeleteResult = await Place.deleteOne({
      placeId: businessId.toString()
    }).session(session);

    console.log(`Deleted associated Place: ${placeDeleteResult.deletedCount} document(s)`);

    // 3. Delete the Business document
    await Business.deleteOne({ _id: businessId }).session(session);

    // 4. Update the User: remove business reference and revert accountType if needed
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $pull: { business: { businessId: businessId } }, // Remove this specific business from array
        $set: { 
          accountType: 'Personal', // Safe to set — if they have another business later, it can be updated
          updatedAt: new Date()
        }
      },
      { new: true, session }
    );

    if (!updatedUser) {
      throw new Error('Failed to update user after deleting business');
    }

    // 5. Commit transaction
    await session.commitTransaction();

    // Convert _id to string for clean response
    deletedBusinessDoc._id = deletedBusinessDoc._id.toString();
    deletedBusinessDoc.owner = deletedBusinessDoc.owner.toString();

    res.status(200).json({
      success: true,
      message: 'Business deleted successfully',
      deletedBusiness: deletedBusinessDoc
    });

  } catch (error) {
    await session.abortTransaction();
    console.error('deleteBusiness error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to delete business',
      error: process.env.NODE_ENV === 'production' ? undefined : error.message
    });
  } finally {
    session.endSession();
  }
};

// Update Business Profile
exports.updateBusinessProfile = catchAsync(async (req, res) => {
    try {
        if (req.user.accountType !== 'Business') {
            return res.status(400).json({ success: false, message: 'Only business users can update this' });
        }
        const { address, description, openHours, profilePicture } = req.body;
        const user = req.user;

        if (address) user.address = address;
        if (description) user.description = description;
        if (openHours) user.openHours = openHours;
        if (profilePicture) user.profilePicture = profilePicture;       

        await user.save();
        res.json({ success: true, message: 'Profile updated successfully.' });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
})


exports.searchBusinesses = catchAsync(async (req, res) => {
    try {
        const { q } = req.query;
        
        if (!q) {
            return res.status(400).json({ success: false, message: 'Query parameter is required.' });
        }

        // Simple regex search on businessName and description (case-insensitive)
        const businesses = await Business.find({
        $or: [
            { businessName: { $regex: q, $options: 'i' } },
            { description: { $regex: q, $options: 'i' } },
            { category: { $regex: q, $options: 'i' } },
            { tags: { $elemMatch: { $regex: q, $options: 'i' } } }
        ]
        }).sort({ createdAt: -1 })
        .limit(20)
        .select('businessName description location tags category profilePicture owner _id'); 

        if (businesses.length === 0) {
            return res.status(404).json({ success: false, message: 'No businesses found matching the query.' });
        }

        res.status(200).json({
            success: true,
            message: 'Businesses found',
            count: businesses.length,
            businesses
        });
    } catch (error) {
        console.error('Error in searchBusinesses:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});


exports.addTip = async (req, res) => {
    try {
        const { businessId } = req.params;
        const { tipText } = req.body;
        const userId = req.user._id; // Use authenticated user's ID

        const newTip = await Tip.create({ businessId, userId, tipText });
        res.status(201).json({ success: true, message: 'Tip added', tip: newTip });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getTips = async (req, res) => {
    try {
        const { businessId } = req.params;
        const tips = await Tip.find({ businessId }).sort({ createdAt: -1 }).populate('userId', 'username').populate('upvoters', 'username');
        res.json({ success: true, tips });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.upvoteTip = async (req, res) => {
    try {
        const { tipId } = req.params;
        const tip = await Tip.findById(tipId);
        if (!tip) return res.status(404).json({ success: false, message: 'Tip not found' });

        const userId = req.user._id; 
        if (!tip.upvoters.includes(userId)) {
        tip.upvotes += 1;
        tip.upvoters.push(userId);
        const updatedTip = await tip.save();
        res.json({ success: true, message: 'Tip upvoted', tip: updatedTip });
        } else {
        res.status(400).json({ success: false, message: 'You have already upvoted this tip' });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.verifyBusiness = catchAsync(async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        // Check for req.user and user ID
        if (!req.user || (!req.user._id && !req.user.id)) {
            await session.abortTransaction();
            session.endSession();
            return res.status(401).json({ success: false, message: 'Unauthorized: User not authenticated or ID missing.' });
        }

        // Use req.user.id if req.user._id is not available
        let userId = req.user._id || req.user.id;
        if (typeof userId !== 'string') {
            userId = userId.toString(); // Convert to string if it's an ObjectId
        }

        // Validate userId format
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ success: false, message: 'Invalid user ID format.' });
        }

        // Get businessId from request body or params
        const { businessId, proofOfIdentity, proofOfOwnership } = req.body; // Alternatively, use req.params.businessId
        if (!businessId) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ success: false, message: 'Business ID is required.' });
        }

        // Validate businessId format
        if (!mongoose.Types.ObjectId.isValid(businessId)) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ success: false, message: 'Invalid business ID format.' });
        }

        // Check if business exists
        const business = await Business.findById(businessId).session(session);
        if (!business) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ success: false, message: 'Business not found.' });
        }

        // Check if user is the owner
        if (business.owner.toString() !== userId) {
            await session.abortTransaction();
            session.endSession();
            return res.status(403).json({ success: false, message: 'You are not the owner of this business.' });
        }

        // Check if business is already verified
        if (business.isBusinessVerified) {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ success: false, message: 'Business is already verified.' });
        }

        // Update isBusinessVerified to true
        business.isBusinessVerified = true;
        await business.save({ session });

        // Commit the transaction
        await session.commitTransaction();
        session.endSession();

        res.status(200).json({
            success: true,
            message: 'Business verified successfully.',
            business: {
                businessId: business._id,
                businessName: business.businessName,
                proofOfIdentity: '',
                proofOfOwnership: '',
                isBusinessVerified: business.isBusinessVerified,
            },
        });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        console.error('Error in setBusinessVerified:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});

exports.toggleFollowBusiness = catchAsync(async (req, res) => {
    try {
        const businessId = req.params.businessId; // Target business
        const userId = req.user._id || req.user.id; // Logged-in user (owner)
        const username = req.user.username;

        if (!businessId) {
            return res.status(400).json({ success: false, message: 'Business ID is required.' });
        }

        if (!mongoose.Types.ObjectId.isValid(businessId)) {
            return res.status(400).json({ success: false, message: 'Invalid business ID format.' });
        }

        // Fetch target business and the FOLLOWER's business (if they have one)
        const [targetBusiness, followerBusiness] = await Promise.all([
            Business.findById(businessId),
            Business.findOne({ owner: userId }) // ← CORRECT: find business owned by this user
        ]);

        if (!targetBusiness) {
            return res.status(404).json({ success: false, message: 'Business not found.' });
        }

        if (targetBusiness.owner.toString() === userId.toString()) {
            return res.status(400).json({ success: false, message: 'You cannot follow or unfollow your own business.' });
        }

        // Initialize target
        if (!Array.isArray(targetBusiness.followers)) targetBusiness.followers = [];
        if (typeof targetBusiness.followersCount !== 'number') targetBusiness.followersCount = 0;

        // Initialize follower's business if exists
        let shouldUpdateFollowerBusiness = false;
        if (followerBusiness) {
            if (!Array.isArray(followerBusiness.following)) followerBusiness.following = [];
            if (typeof followerBusiness.followingCount !== 'number') followerBusiness.followingCount = 0;
            shouldUpdateFollowerBusiness = true;
        }

        const isCurrentlyFollowing = targetBusiness.followers.some(
            id => id.toString() === userId.toString()
        );

        if (isCurrentlyFollowing) {
            // UNFOLLOW
            targetBusiness.followers = targetBusiness.followers.filter(
                id => id.toString() !== userId.toString()
            );
            targetBusiness.followersCount = Math.max(0, targetBusiness.followersCount - 1);

            if (shouldUpdateFollowerBusiness) {
                followerBusiness.following = followerBusiness.following.filter(
                    id => id.toString() !== businessId.toString()
                );
                followerBusiness.followingCount = Math.max(0, followerBusiness.followingCount - 1);
            }

            await Promise.all([
                targetBusiness.save(),
                shouldUpdateFollowerBusiness ? followerBusiness.save() : Promise.resolve()
            ]);

            return res.status(200).json({
                success: true,
                message: 'Successfully unfollowed business.',
                business: {
                    _id: targetBusiness._id,
                    businessName: targetBusiness.businessName,
                    followersCount: targetBusiness.followersCount,
                    isFollowing: false,
                },
                followerUpdate: shouldUpdateFollowerBusiness ? {
                    followingCount: followerBusiness.followingCount
                } : null
            });
        } else {
            // FOLLOW
            targetBusiness.followers.push(userId);
            targetBusiness.followersCount += 1;

            let createdNotification = null;
            try {
                createdNotification = await createNotification(
                    targetBusiness.owner,
                    'new_follower',
                    `${username} has followed your business ${targetBusiness.businessName}.`,
                    businessId,
                    userId
                );
            } catch (err) {
                console.error('Notification error:', err);
            }

            if (shouldUpdateFollowerBusiness) {
                followerBusiness.following.push(businessId);
                followerBusiness.followingCount += 1;
            }

            await Promise.all([
                targetBusiness.save(),
                shouldUpdateFollowerBusiness ? followerBusiness.save() : Promise.resolve()
            ]);

            const io = getIo();
            if (io) {
                io.to(`business_${businessId}`).emit('businessFollowed', { /* ... */ });
                io.to(`user_${targetBusiness.owner}`).emit('newFollower', { /* ... */ });
            }

            return res.status(200).json({
                success: true,
                message: 'Successfully followed business.',
                business: {
                    _id: targetBusiness._id,
                    businessName: targetBusiness.businessName,
                    followersCount: targetBusiness.followersCount,
                    isFollowing: true,
                    followers: targetBusiness.followers,
                    following: targetBusiness.following,
                },
                followerUpdate: shouldUpdateFollowerBusiness ? {
                    followingCount: followerBusiness.followingCount
                } : null,
                createdNotification,
            });
        }
    } catch (error) {
        console.error('Toggle follow error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Get business followers count (for profile display)
exports.getBusinessFollowersCount = catchAsync(async (req, res) => {
    try {
        const { businessId } = req.params;
        const userId = req.user._id || req.user.id;

        if (!mongoose.Types.ObjectId.isValid(businessId)) {
            return res.status(400).json({ success: false, message: 'Invalid business ID format.' });
        }

        // Find the business and populate the followers field with User data
        const business = await Business.findById(businessId).populate('followers', '_id'); // Populate only _id from User
        if (!business) {
            return res.status(404).json({ success: false, message: 'Business not found.' });
        }

        // Check if user is owner or authenticated
        if (business.owner.toString() !== userId.toString() && !req.user) {
            return res.status(403).json({ success: false, message: 'Access denied.' });
        }

        const isFollowing = business.followers.some(follower => 
            follower._id.toString() === userId.toString()
        );

        // Extract follower IDs from the populated followers array
        const followerIds = business.followers.map(follower => follower._id.toString());

        res.status(200).json({
            success: true,
            followersCount: business.followersCount,
            isFollowing: isFollowing,
            followers: followerIds // Array of follower user IDs
        });
    } catch (error) {
        console.error('Get followers count error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
});
// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Business categories with their associated tags
const BUSINESS_CATEGORIES = {
  'Food & Dining': [
    'Traditional Nigerian Kitchens (Buka)',
    'Breakfast & Brunch',
    'Restaurants & Eateries',
    'Street Food & Night Bites',
    'Quick Bites & Snacks',
    'Fine Dining',
    'Romantic Dining',
    'Buffet & Lounge Dining',
    'Fast Food & Takeout',
    'Cafés & Coffee Shops',
    'Burger, Wrap & Sandwich Spots',
    'BBQ & Grill Houses',
    'Spicy Food Spots',
    'Late-Night Takeout',
    'Suya & Grills',
    'Bakery & Pastry Shops',
    'Brunch & Chill Cafés',
    'All-You-Can-Eat Buffets',
    'Shawarma & Grill Snacks',
    'Seafood Restaurants',
    'Asian & Fusion Cuisine',
    'Coastal & Seafood Flavors'
  ],
  'Online Shopping': [
    'Groceries & Essentials',
    'Women’s Fashion',
    'Men’s Fashion',
    'Footwear & Shoes',
    'Electronics & Gadgets',
    'Beauty & Personal Care',
    'Bags & Accessories',
    'Activewear & Fitness Gear',
    'Home Appliances & Electronics',
    'Food & Drinks Marketplace',
    'Kids’ Items & Toys',
    'Travel & Luggage',
    'Designer & Luxury Fashion',
    'Jewelry & Watches'
  ],
  'Social & Outings': [
    'Family Fun Spots',
    'Adventure & Thrill Parks',
    'Events & Festivals',
    'Beach & Waterfront Activities',
    'Karaoke & Open Mic Nights',
    'Cinemas & Movie Experiences',
    'Food & Culinary Experiences',
    'Live Music & Concerts',
    'Wellness & Chill Spots',
    'Creative Hobby Classes',
    'Urban & Extreme Sports',
    'Gaming & Esports Arenas',
    'Culture & Heritage Sites',
    'Fishing & Water Activities',
    'Fitness & Wellness Festivals',
    'Art Galleries & Creative Spaces',
    'Camping & Glamping',
    'Food & Drink Festivals'
  ],
  'Hotels & Stays': [
    'Budget Shortlets',
    'Airbnb & Short-Term Rentals',
    'Serviced Shortlets',
    'VIP & Luxury Shortlets',
    'Beachfront Villas',
    'Serviced Apartments',
    'Couple-Friendly Stays',
    'Family-Friendly Shortlets',
    'Long-Term Rentals'
  ],
  // 'Services & Car Rentals': [
  //   'Car Rentals',
  //   'Catering & Food Services',
  //   'Delivery & Logistics',
  //   'Beauty & Grooming',
  //   'Event Equipment Rentals',
  //   'DJ & Entertainment',
  //   'Security & Bodyguard Services',
  //   'Photography & Videography',
  //   'Domestic Help & Errands',
  //   'Technical Fixers & Handymen',
  //   'Party Supplies & Rentals',
  //   'Car Wash & Auto Care',
  //   'Home Cleaning & Helpers'
  // ],
  'Services & Rentals': [
    'Car Rentals',
    'Catering & Food Services',
    'Delivery & Logistics',
    'Beauty & Grooming',
    'Event Equipment Rentals',
    'DJ & Entertainment',
    'Security & Bodyguard Services',
    'Photography & Videography',
    'Domestic Help & Errands',
    'Technical Fixers & Handymen',
    'Party Supplies & Rentals',
    'Car Wash & Auto Care',
    'Home Cleaning & Helpers'
  ],
  'Nightlife & Hotspots': [
    'Nightclubs & Party Hubs',
    'Bars & Lounges',
    'VIP Lounges',
    'Live Music Venues',
    'Festivals & Night Events',
    'Rooftop & Open-Air Spots',
    'Themed Party Venues',
    'Cocktail & Mixology Bars',
    'Late-Night Food Spots',
    'Karaoke & Open Mics',
    'Arcades & Fun Hubs'
  ]
};

// Personal user tags/likes
const PERSONAL_TAGS = [
  'Trending Food & Buka Spots',
  'Drinks & Nightlife',
  // 'Fine Dining',
  // 'Dates & Romantic Spots',
  'Hotels, Lodges & Shortlets',
  'Outdoor & Activities',
  'Online Shopping',
  'Beauty & Wellness',
  'Services & Rentals',
  // 'Fitness & Gyms',
  'Travels & Holiday Destinations',
  'Hot Events & Happenings',
  // 'Automobile & Car Care',
  // 'Family & Kids',
  // 'Smart Talks & Seminars',
  // 'Tech & Gadgets Hubs',
  'Chill & Relax'
];

const DATA_FOR_CURATED_FOR_YOU = [
    {
    "id": "1",
    "name": "Dabs Lounge",
    "category": "Nightlife & Hotspots",
    "tags": ["Rooftop Turnups", "Lounge", "DJ Nights", "Cocktail Bar"],
    "location": "Abuja, FCT",
    "rating": 4.5,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "2",
    "name": "The Chef's Palace",
    "category": "Food & Dining",
    "tags": ["Fine Dining", "Continental", "Cocktail Bar"],
    "location": "Jalingo, Taraba",
    "rating": 5.0,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "3",
    "name": "Makeup by Tola",
    "category": "Services & Rentals",
    "tags": ["Makeup Artist", "On-Demand Service"],
    "location": "Abuja, FCT",
    "rating": 4.9,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "4",
    "name": "Horse Riding Club",
    "category": "Outdoor & Activities",
    "tags": ["Horse Riding", "Hiking Trails"],
    "location": "Kaduna, Kaduna",
    "rating": 4.9,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "5",
    "name": "Nail Glow Studio",
    "category": "Beauty & Personal Care",
    "tags": ["Nail Studio", "Home Service Available"],
    "location": "Lekki Phase 1, Lagos",
    "rating": 8.2,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"    
    },
    {
    "id": "6",
    "name": "Gadgets Galore",
    "category": "Online Shopping Store",
    "tags": ["Tech & Gadgets", "Office Equipment"],
    "location": "Online",
    "rating": 5.9,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "7",
    "name": "Resort Paradise",
    "category": "Hotels & Stays",
    "tags": ["Resort", "Family Friendly", "Pet Friendly"],
    "location": "Opp. UNICAL First Gate, Calabar, Cross River",
    "rating": 6.7,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "8",
    "name": "Chillers 7 Lounge",
    "category": "Social & Leisure",
    "tags": ["Game Lounge", "Boardgame Cafe", "Group Hangout Spot"],
    "location": "Beside Brown Towers, Eleyele, Ibadan, Oyo",
    "rating": 4.5,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "9",
    "name": "Afrobeats HQ",
    "category": "Nightlife & Hotspots",
    "tags": ["Afrobeats Nights", "Club", "Dancefloor"],
    "location": "Port Harcourt, Rivers",
    "rating": 4.2,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "10",
    "name": "Mama T's Bukka",
    "category": "Food & Dining",
    "tags": ["Bukka", "Local Dishes", "Quick Bites"],
    "location": "Ibadan, Oyo",
    "rating": 4.1,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "11",
    "name": "Grill Master's Spot",
    "category": "Food & Dining",
    "tags": ["Grill/Barbecue", "Quick Bites"],
    "location": "Ikeja, Lagos",
    "rating": 4.6,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "12",
    "name": "Prince Rentals Ltd.",
    "category": "Services & Rentals",
    "tags": ["Car Rental", "Delivery Rider"],
    "location": "Port Harcourt, Rivers",
    "rating": 4.3,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "13",
    "name": "Events by Yemi",
    "category": "Services & Rentals",
    "tags": ["Event Decorator", "Event Planner"],
    "location": "Ikoyi, Lagos",
    "rating": 4.7,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "14",
    "name": "El Cubo de Aventura",
    "category": "Outdoor & Activities",
    "tags": ["Adventure Park", "Boat Cruise", "Horse Riding"],
    "location": "El Cubo de Aventura Park, Ilesha, Osun State",
    "rating": 7.5,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "15",
    "name": "Serene Spa",
    "category": "Beauty & Personal Care",
    "tags": ["Spa", "Facial & Skin Clinic"],
    "location": "No 177, Millennium Plaza, Maitama, Abuja",
    "rating": 5.9,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "16",
    "name": "Sir K Hair Treatment and Barbing Salon",
    "category": "Beauty & Personal Care",
    "tags": ["Barbershop", "Men Grooming"],
    "location": "Beside Faculty of Science Building Complex, Rivers State University, Diobu, Port Harcourt, Rivers",
    "rating": 4.7,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "17",
    "name": "Nail Glow Studio",
    "category": "Beauty & Personal Care",
    "tags": ["Nail Studio", "Home Service Available"],
    "location": "Lekki Phase 1, Lagos",
    "rating": 7.8,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "18",
    "name": "Unique Clothing Line",
    "category": "Online Shopping Store",
    "tags": ["Urban Streetwear", "Shoes & Sneakers", "Accessories/Jewelry"],
    "location": "Online",
    "rating": 6.7,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "19",
    "name": "Thrift & Co.",
    "category": "Online Shopping Store",
    "tags": ["Thrift Store", "Unisex Wears"],
    "location": "Online",
    "rating": 9.1,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "20",
    "name": "Luxury City Hotel",
    "category": "Hotels & Stays",
    "tags": ["Hotel", "Luxury Stay", "Business Travel"],
    "location": "Airport Road, Abuja, FCT",
    "rating": 7.9,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "21",
    "name": "Resort Paradise",
    "category": "Hotels & Stays",
    "tags": ["Resort", "Family Friendly", "Pet Friendly"],
    "location": "No. 3, Chief Charles Okafor Street, Effurun, Warri, Delta",
    "rating": 5.7,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    },
    {
    "id": "22",
    "name": "Paint & Sip Studio",
    "category": "Social & Leisure",
    "tags": ["Sip & Paint", "Art Cafe"],
    "location": "Abuja, FCT",
    "rating": 7.7,
    "image": "https://res.cloudinary.com/dfklltb12/image/upload/v1758457364/city-guide-places/odjy3a5690rrafjycvbh.jpg"
    }
]

// Category schema for business users
const categorySchema = new mongoose.Schema({
  category: {
    type: String,
    // required: [true, 'Category is required'],
    enum: {
      values: Object.keys(BUSINESS_CATEGORIES),
      message: 'Invalid business category'
    }
  },
  tags: {
    type: String,
    // required: [true, 'Tags are required'],
    validate: {
      validator: function(tags) {
        if (!tags || typeof tags !== 'string' || tags.trim() === '') {
          return false;
        }
        const validTagsArray = BUSINESS_CATEGORIES[this.category].split(', ');
        const inputTagsArray = tags.split(', ');
        return inputTagsArray.every(tag => validTagsArray.includes(tag.trim()));
      },
      message: 'Invalid tags for the selected category'
    }
  }
}, { _id: false });


// Business reference schema within User model
const businessRefSchema = new mongoose.Schema({
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business' }
}, { _id: false });

const postSchema = new mongoose.Schema({
  images: [{ type: String }],  // Array of image URLs
  caption: { type: String },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  taggedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
  saved: {type: Number, default: 0},
  savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: {
    type: [{
      _id: { type: mongoose.Schema.Types.ObjectId, default: () => new mongoose.Types.ObjectId() },
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      username: { type: String, required: true },
      userProfilePicture: { type: String },
      text: { type: String, required: true, trim: true },
      createdAt: { type: Date, default: Date.now }
    }],
    default: []  
  } // This ensures new posts always have comments: []
}, {_id: true});


const reviewSchema = new mongoose.Schema({
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      rating: { type: Number, min: 1, max: 5, required: true },  // 🆕 Stars (1-5)
      text: { type: String, required: true },
      image: String,  // Optional photo URL
      likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],  // User IDs
      comments: [{
          userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
          text: String,
          createdAt: { type: Date, default: Date.now }
      }],
      createdAt: { type: Date, default: Date.now },
      updatedAt: Date
}, {_id: true});

// Main user schema
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
      'Please enter a valid email address'
    ]
  },
  fullname: {
    type: String,
    required: [true, 'Fullname is required'],
    // unique: true, // Be careful making a fullname unique, as multiple users can have the same name.
    trim: true,
    minlength: [3, 'Fullname must be at least 5 characters long'],
    maxlength: [30, 'Fullname cannot exceed 30 characters'],
    match: [
        /^[a-zA-Z\s]+$/, // <-- UPDATED REGEX: Allows letters and spaces
        'Fullname can only contain letters and spaces'
    ]
  },
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username cannot exceed 30 characters'],
    match: [
      /^[a-zA-Z0-9_]+$/,
      'Username can only contain letters, numbers, and underscores'
    ]
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long'],
    select: false
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    match: [
      /^[\+]?[0-9]{11}$/,
      'Please enter a valid phone number'
    ]
  },
  bio: { 
    type: String,
    default: '',
    maxlength: [500, 'Bio cannot exceed 500 characters'],
    validate: {
      validator: function(val) {
        return !val || val.length >= 0; // Allow empty or any length up to maxlength
      }
    }
  },
  profileLinks: {
    type: [String],
    default: [],
    required: false
  },
  accountType: {
    type: String,
    enum: {
      values: [null, 'Personal', 'Business'],
      message: 'Account type must be either null, Personal, or Business'
    },
    default: null
  },
  posts: {
    type: [postSchema],
    default: []
  },
  reviews: [{
    type: [reviewSchema],
    default: []
  }],
  business: {
    type: [businessRefSchema],
    default: null,
    validate: {
      validator: function(businessArray) {
        // If accountType is not yet set (i.e., on initial signup), skip validation.
        if (!this.accountType) return true;
        
        // Normalize null/undefined to an empty array for consistent checking
        const arrayToCheck = businessArray === null || businessArray === undefined ? [] : businessArray;

        if (this.accountType === 'Personal') {
          // Personal users must have an empty business array
          return arrayToCheck.length === 0;
        }

        if (this.accountType === 'Business') {
          // ✅ CORRECTED LOGIC: Allow an empty array (meaning no business is linked yet)
              // or an array containing actual references.
          return Array.isArray(arrayToCheck);
        }
        
        return true;
      },
      // 💡 NOTE: The validator message is still slightly misleading but the logic is now correct.
      message: 'Business array must be empty for Personal users and an array for Business users'
    }
  },
  tags: {
    type: [String],
    validate: {
      validator: function(tags) {
        if (!tags || tags.length === 0) return true; // tags not required at signup
        if (this.accountType === 'Personal') {
          return tags.every(tag => PERSONAL_TAGS.includes(tag));
        }
        if (this.accountType === 'Business') {
          return false; // Business users should not have tags
        }
        return true;
      },
      message: 'Invalid tags for Personal account or tags provided for Business account'
    }
  },
  categories: {
    type: [categorySchema],
    validate: {
      validator: function(categories) {
        if (!categories || categories.length === 0) return true; // categories not required
        if (this.accountType === undefined) return true; // Allow undefined accountType
        if (this.accountType === 'Business') {
          return Array.isArray(categories) && categories.length > 0;
        }
        if (this.accountType === 'Personal') {
          return false; // Personal users should not have categories
        }
        return true;
      },
      message: 'Business accounts must have at least one category, or categories provided for Personal account'
    },
    select: false
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  emailVerificationCode: {
    type: String,
    select: false
  },
  emailVerificationExpires: {
    type: Date,
    select: false
  },
  passwordResetCode: {
    type: String,
    select: false
  },
  passwordResetExpires: {
    type: Date,
    select: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLoginAt: {
    type: Date
  },
  userProfilePicture: {
    type: String,
    default: ''
  },
  profileCompleteness: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      delete ret.password;
      delete ret.emailVerificationCode;
      delete ret.emailVerificationExpires;
      delete ret.passwordResetCode;
      delete ret.passwordResetExpires;
      delete ret.visitedBy;
      return ret;
    }
  },
  toObject: {
    transform: function(doc, ret) {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  },
  virtuals: true
});

// Indexes for better performance
// userSchema.index({ email: 1 });
// userSchema.index({ username: 1 });
// userSchema.index({ phoneNumber: 1 });
// userSchema.index({ accountType: 1 });
// userSchema.index({ isEmailVerified: 1 });
// userSchema.index({ emailVerificationCode: 1 });
// userSchema.index({ createdAt: -1 });

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to calculate profile completeness
userSchema.pre('save', function(next) {
  let completeness = 0;
  const fields = ['email', 'username', 'phoneNumber', 'accountType'];
  fields.forEach(field => {
    if (this[field] && this[field].toString().trim()) {
      completeness += 20;
    }
  });
  if (this.accountType === 'Personal' && this.tags && this.tags.length > 0) {
    completeness += 20;
  } else if (this.accountType === 'Business' && this.categories && this.categories.length > 0) {
    completeness += 20;
  }
  this.profileCompleteness = completeness;
  next();
});

// Instance method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    if (!this.password) throw new Error('Password not found');
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Instance method to generate email verification code
userSchema.methods.generateEmailVerificationCode = function() {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  this.emailVerificationCode = crypto.createHash('sha256').update(code).digest('hex');
  this.emailVerificationExpires = new Date(Date.now() + 15 * 60 * 1000);
  return code;
};

// Instance method to verify email verification code
userSchema.methods.verifyEmailCode = function(candidateCode) {
  if (!this.emailVerificationCode || !this.emailVerificationExpires) return false;
  if (Date.now() > this.emailVerificationExpires) return false;
  const hashedCandidate = crypto.createHash('sha256').update(candidateCode).digest('hex');
  return this.emailVerificationCode === hashedCandidate;
};

// Instance method to clear verification code
userSchema.methods.clearVerificationCode = function() {
  this.emailVerificationCode = undefined;
  this.emailVerificationExpires = undefined;
};

// Instance method to generate password reset code
userSchema.methods.generatePasswordResetCode = function() {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  this.passwordResetCode = crypto.createHash('sha256').update(code).digest('hex');
  this.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
  return code;
};

// Instance method to verify password reset code
userSchema.methods.verifyPasswordResetCode = function(code) {
  if (!this.passwordResetCode || !this.passwordResetExpires) return false;
  if (Date.now() > this.passwordResetExpires) return false;
  if (typeof code !== 'string') return false; // Add this check
  const hashedCode = crypto.createHash('sha256').update(code).digest('hex');
  return this.passwordResetCode === hashedCode;
};

// Instance method to clear password reset code
userSchema.methods.clearPasswordResetCode = function() {
  this.passwordResetCode = undefined;
  this.passwordResetExpires = undefined;
};

// Static method to get available business categories
userSchema.statics.getBusinessCategories = function() {
  return BUSINESS_CATEGORIES;
};

// Static method to get available personal tags
userSchema.statics.getPersonalTags = function() {
  return PERSONAL_TAGS;
};

// Static method to find user by email with password
userSchema.statics.findByEmailWithPassword = function(email) {
  return this.findOne({ email: email.toLowerCase() }).select('+password');
};

// Static method to find user by username
userSchema.statics.findByUsername = function(username) {
  return this.findOne({ username: new RegExp(`^${username}$`, 'i') });
};

// userSchema.virtual('postsCount').get(function () {
//   return this.posts.length;
// });

// userSchema.virtual('followersCount').get(function () {
//   return this.followers.length;
// });

// userSchema.virtual('followingCount').get(function () {
//   return this.following.length;
// });

userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

const User = mongoose.model('User', userSchema);
module.exports = { User, BUSINESS_CATEGORIES, PERSONAL_TAGS, DATA_FOR_CURATED_FOR_YOU };
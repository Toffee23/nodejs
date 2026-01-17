const mongoose = require('mongoose');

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


const businessSchema = new mongoose.Schema({
    category: {
            type: String,
            enum: Object.keys(BUSINESS_CATEGORIES),
            required: true
    },
    tags: [{
        type: String,
        validate: {
        validator: function(value) {
            const category = this.category;
            return category && BUSINESS_CATEGORIES[category]?.includes(value);
        },
        message: props => `${props.value} is not a valid tag for the selected category`
        }
    }],

    // BUSINESS USERS
    accountType: {
        type: String,
        default: 'Business',
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        // required: function() { return this.accountType === 'Business'; }
    },
    businessName: {
        type: String,
        default: ''
    },
    location: {
        type: String,
        default: ''
    },
    description: {
        type: String,
        default: ''
    },
    isBusinessVerified: {
        type: Boolean,
        default: false
    },
    proofOfIdentity: { type: String },
    proofOfOwnership: { type: String },
    rating: {
        type: Number,
        default: 0
    },
    reviewsCount: {
        type: Number,
        default: 0
    },
    openHours: {
        type: String,
        default: ''
    },
    businessProfilePicture: {
        type: String,
        default: ''
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    views: {
        type: Number,
        default: 0
    },
    followers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    followersCount: {
        type: Number,
        default: 0
    },
    // Following functionality (businesses this business follows)
    following: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    followingCount: {
        type: Number,
        default: 0
    },
    visitedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
    }, {
    timestamps: true,
});

businessSchema.index({ businessName: 'text', description: 'text', categories: 'text', tags: 'text' });

const Business = mongoose.model('Business', businessSchema);
module.exports = { Business, BUSINESS_CATEGORIES };  

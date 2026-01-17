const {User, BUSINESS_CATEGORIES, PERSONAL_TAGS, DATA_FOR_CURATED_FOR_YOU} = require('../models/userModel.js');

// GET /api/showcase/categories
exports.getAllCategories = async (req, res) => {
  const categories = [
    {
      name: "Food & Dining",
    //   slug: "food-dining",
      subcategories: [
        "Traditional Nigerian Kitchens (Buka)",
        "Breakfast & Brunch",
        "Restaurants & Eateries",
        "Street Food & Night Bites",
        "Quick Bites & Snacks",
        "Fine Dining",
        "Romantic Dining",
        "Buffet & Lounge Dining",
        "Fast Food & Takeout",
        "Cafés & Coffee Shops",
        "Burger, Wrap & Sandwich Spots",
        "BBQ & Grill Houses",
        "Spicy Food Spots",
        "Late-Night Takeout",
        "Suya & Grills",
        "Bakery & Pastry Shops",
        "Brunch & Chill Cafés",
        "All-You-Can-Eat Buffets",
        "Shawarma & Grill Snacks",
        "Seafood Restaurants",
        "Asian & Fusion Cuisine",
        "Coastal & Seafood Flavors"
      ]
    },
    {
      name: "Online Shopping",
    //   slug: "online-shopping",
      subcategories: [
        "Groceries & Essentials",
        "Women’s Fashion",
        "Men’s Fashion",
        "Footwear & Shoes",
        "Electronics & Gadgets",
        "Beauty & Personal Care",
        "Bags & Accessories",
        "Activewear & Fitness Gear",
        "Home Appliances & Electronics",
        "Food & Drinks Marketplace",
        "Kids’ Items & Toys",
        "Travel & Luggage",
        "Designer & Luxury Fashion",
        "Jewelry & Watches"
      ]
    },
    {
      name: "Social & Outings",
    //   slug: "social-outings",
      subcategories: [
        "Family Fun Spots",
        "Adventure & Thrill Parks",
        "Events & Festivals",
        "Beach & Waterfront Activities",
        "Karaoke & Open Mic Nights",
        "Cinemas & Movie Experiences",
        "Food & Culinary Experiences",
        "Live Music & Concerts",
        "Wellness & Chill Spots",
        "Creative Hobby Classes",
        "Urban & Extreme Sports",
        "Gaming & Esports Arenas",
        "Culture & Heritage Sites",
        "Fishing & Water Activities",
        "Fitness & Wellness Festivals",
        "Art Galleries & Creative Spaces",
        "Camping & Glamping",
        "Food & Drink Festivals"
      ]
    },
    {
      name: "Hotels & Stays",
    //   slug: "hotels-stays",
      subcategories: [
        "Budget Shortlets",
        "Airbnb & Short-Term Rentals",
        "Serviced Shortlets",
        "VIP & Luxury Shortlets",
        "Beachfront Villas",
        "Serviced Apartments",
        "Couple-Friendly Stays",
        "Family-Friendly Shortlets",
        "Long-Term Rentals"
      ]
    },
    {
      name: "Services & Car Rentals",
    //   slug: "services-car-rentals",
      subcategories: [
        "Car Rentals",
        "Catering & Food Services",
        "Delivery & Logistics",
        "Beauty & Grooming",
        "Event Equipment Rentals",
        "DJ & Entertainment",
        "Security & Bodyguard Services",
        "Photography & Videography",
        "Domestic Help & Errands",
        "Technical Fixers & Handymen",
        "Party Supplies & Rentals",
        "Car Wash & Auto Care",
        "Home Cleaning & Helpers"
      ]
    },
    {
      name: "Nightlife & Hotspots",
    //   slug: "nightlife-hotspots",
      subcategories: [
        "Nightclubs & Party Hubs",
        "Bars & Lounges",
        "VIP Lounges",
        "Live Music Venues",
        "Festivals & Night Events",
        "Rooftop & Open-Air Spots",
        "Themed Party Venues",
        "Cocktail & Mixology Bars",
        "Late-Night Food Spots",
        "Karaoke & Open Mics",
        "Arcades & Fun Hubs"
      ]
    }
  ];

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories
  });
};

// GET /api/showcase/categories/random-subcategories
exports.getRandomSubcategories = async (req, res) => {
  const categories = [
    {
      name: "Food & Dining",
      subcategories: [
        "Traditional Nigerian Kitchens (Buka)",
        "Breakfast & Brunch",
        "Restaurants & Eateries",
        "Street Food & Night Bites",
        "Quick Bites & Snacks",
        "Fine Dining",
        "Romantic Dining",
        "Buffet & Lounge Dining",
        "Fast Food & Takeout",
        "Cafés & Coffee Shops",
        "Burger, Wrap & Sandwich Spots",
        "BBQ & Grill Houses",
        "Spicy Food Spots",
        "Late-Night Takeout",
        "Suya & Grills",
        "Bakery & Pastry Shops",
        "Brunch & Chill Cafés",
        "All-You-Can-Eat Buffets",
        "Shawarma & Grill Snacks",
        "Seafood Restaurants",
        "Asian & Fusion Cuisine",
        "Coastal & Seafood Flavors"
      ]
    },
    {
      name: "Online Shopping",
      subcategories: [
        "Groceries & Essentials",
        "Women’s Fashion",
        "Men’s Fashion",
        "Footwear & Shoes",
        "Electronics & Gadgets",
        "Beauty & Personal Care",
        "Bags & Accessories",
        "Activewear & Fitness Gear",
        "Home Appliances & Electronics",
        "Food & Drinks Marketplace",
        "Kids’ Items & Toys",
        "Travel & Luggage",
        "Designer & Luxury Fashion",
        "Jewelry & Watches"
      ]
    },
    {
      name: "Social & Outings",
      subcategories: [
        "Family Fun Spots",
        "Adventure & Thrill Parks",
        "Events & Festivals",
        "Beach & Waterfront Activities",
        "Karaoke & Open Mic Nights",
        "Cinemas & Movie Experiences",
        "Food & Culinary Experiences",
        "Live Music & Concerts",
        "Wellness & Chill Spots",
        "Creative Hobby Classes",
        "Urban & Extreme Sports",
        "Gaming & Esports Arenas",
        "Culture & Heritage Sites",
        "Fishing & Water Activities",
        "Fitness & Wellness Festivals",
        "Art Galleries & Creative Spaces",
        "Camping & Glamping",
        "Food & Drink Festivals"
      ]
    },
    {
      name: "Hotels & Stays",
      subcategories: [
        "Budget Shortlets",
        "Airbnb & Short-Term Rentals",
        "Serviced Shortlets",
        "VIP & Luxury Shortlets",
        "Beachfront Villas",
        "Serviced Apartments",
        "Couple-Friendly Stays",
        "Family-Friendly Shortlets",
        "Long-Term Rentals"
      ]
    },
    {
      name: "Services & Car Rentals",
      subcategories: [
        "Car Rentals",
        "Catering & Food Services",
        "Delivery & Logistics",
        "Beauty & Grooming",
        "Event Equipment Rentals",
        "DJ & Entertainment",
        "Security & Bodyguard Services",
        "Photography & Videography",
        "Domestic Help & Errands",
        "Technical Fixers & Handymen",
        "Party Supplies & Rentals",
        "Car Wash & Auto Care",
        "Home Cleaning & Helpers"
      ]
    },
    {
      name: "Nightlife & Hotspots",
      subcategories: [
        "Nightclubs & Party Hubs",
        "Bars & Lounges",
        "VIP Lounges",
        "Live Music Venues",
        "Festivals & Night Events",
        "Rooftop & Open-Air Spots",
        "Themed Party Venues",
        "Cocktail & Mixology Bars",
        "Late-Night Food Spots",
        "Karaoke & Open Mics",
        "Arcades & Fun Hubs"
      ]
    }
  ];

  // Using flatMap to merge the results into a single array of strings
  const result = categories.flatMap(cat => {
    const shuffled = [...cat.subcategories]
    return shuffled.slice(0, 2); // Returns the array of strings directly
  });

  res.status(200).json({
    success: true,
    tags: result
  });
};

exports.selectCategoriesAndTags = (async (req, res) => {
    try {
        const { email, accountType, categories, tags } = req.body;

        // Validate required fields
        if (!email || !accountType) {
            return res.status(400).json({ success: false, message: 'Email and accountType are required' });
        }

        // Find or create user (assuming user exists from signup)
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ success: false, message: 'User not found. Please signup first.' });
        }

        // Validate account type
        if (!['Personal', 'Business'].includes(accountType) || user.accountType !== accountType) {
            return res.status(400).json({ success: false, message: 'Invalid or mismatched account type' });
        }

        if (accountType === 'Personal') {
        if (!tags || !Array.isArray(tags) || tags.length === 0) {
            return res.status(400).json({ success: false, message: 'Tags are required for Personal accounts' });
        }
        if (categories && categories.length > 0) {
            return res.status(400).json({ success: false, message: 'Categories are not allowed for Personal accounts' });
        }
        const invalidTags = tags.filter(tag => !PERSONAL_TAGS.includes(tag));
        if (invalidTags.length > 0) {
            return res.status(400).json({ success: false, message: `Invalid tags: ${invalidTags.join(', ')}` });
        }
        user.tags = tags;
        user.categories = [];
        } else if (accountType === 'Business') {
        if (!categories || !Array.isArray(categories) || categories.length === 0) {
            return res.status(400).json({ success: false, message: 'Categories are required for Business accounts' });
        }
        if (tags && tags.length > 0) {
            return res.status(400).json({ success: false, message: 'Tags are not allowed for Business accounts' });
        }
        const validCategories = Object.keys(BUSINESS_CATEGORIES);
        const newCategories = categories.map(cat => {
            if (!cat.category || !cat.tags || !validCategories.includes(cat.category)) {
                throw new Error(`Invalid category: ${cat.category}`);
            }
            const validTags = BUSINESS_CATEGORIES[cat.category].split(', ');
            const inputTags = cat.tags.split(', ').map(tag => tag.trim());
            const invalidTags = inputTags.filter(tag => !validTags.includes(tag));
            if (invalidTags.length > 0) {
                throw new Error(`Invalid tags for ${cat.category}: ${invalidTags.join(', ')}`);
            }
            return {
            category: cat.category,
            tags: cat.tags
            };
        });
        user.categories = newCategories;
        user.tags = [];
        }

        await user.save();

        res.json({
        success: true,
        message: 'Interests selected successfully.',
        user: {
            id: user._id,
            email: user.email,
            username: user.username,
            phoneNumber: user.phoneNumber,
            accountType: user.accountType,
            categories: user.categories,
            tags: user.tags,
            isEmailVerified: user.isEmailVerified,
            isActive: user.isActive,
            lastLoginAt: user.lastLoginAt,
            profileCompleteness: user.profileCompleteness,
        }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});


exports.getAllBusinessCategories = (async (req, res) => {
    try {
        const categories = Object.keys(BUSINESS_CATEGORIES).map(category => ({
            category,
            tags: BUSINESS_CATEGORIES[category]
        }));

        res.json({
            categories
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch categories' });
    }
});

exports.getAllPersonalTags = (async (req, res) => {
    try {
        res.json({
            tags: PERSONAL_TAGS
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
})

exports.getCuratedForYouData = (async (req, res) => {
    try {
        res.json({
            data: DATA_FOR_CURATED_FOR_YOU
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

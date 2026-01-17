// const Place = require('../models/placeModel.js');
// const {User} = require('../models/userModel.js')

const Place = require('../models/placeModel.js');
const {User} = require('../models/userModel.js')
const {Business} = require('../models/businessModel.js');

const fetchTopRatedByCategory = async (categoryName, res) => {
  try {
    // Fetch high-rated places (4.0+)
    const places = await Place.find({
      category: categoryName,
      rating: { $gte: 4.0, $lte: 5.0 }
    })
      .select(
        'name city rating priceLevel profilePicture images overview pricing subcategories types category website phone'
      )
      .sort({ rating: -1, followersCount: -1 })
      .limit(10)
      .lean();

    // Fetch businesses in the same category (regardless of rating)
    const businesses = await Business.find({
      category: categoryName
    })
      .select(
        'businessName location description rating businessProfilePicture tags category'
      )
      .sort({ rating: -1, followersCount: -1 })
      .lean();

    // Transform businesses to match place structure
    const transformedBusinesses = businesses.map(b => ({
      _id: b._id,
      name: b.businessName,
      city: b.location,
      rating: b.rating || 0,
      profilePicture: b.businessProfilePicture,
      overview: b.description,
      category: b.category,
      tags: b.tags,
      // followersCount: b.followers?.length || 0,
      isBusinessListing: true // Flag to identify it's a business
    }));

    // Combine places and businesses
    const combined = [...places, ...transformedBusinesses];

    if (combined.length === 0) {
      return res.status(200).json({
        success: true,
        message: `No places or businesses found in ${categoryName} yet`,
        count: 0,
        data: []
      });
    }

    res.status(200).json({
      success: true,
      category: categoryName,
      count: combined.length,
      data: combined
    });
  } catch (error) {
    console.error(`Error fetching ${categoryName}:`, error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};

// Individual endpoints
exports.getFoodDining = (req, res) => {
  fetchTopRatedByCategory("Food & Dining", res);
};

exports.getNightlife = (req, res) => {
  fetchTopRatedByCategory("Nightlife & Hotspots", res);
};

exports.getHotelsStays = (req, res) => {
  fetchTopRatedByCategory("Hotels & Stays", res);
};

exports.getOnlineShopping = (req, res) => {
  fetchTopRatedByCategory("Online Shopping", res);
};

exports.getSocialOutings = (req, res) => {
  fetchTopRatedByCategory("Social & Outings", res);
};

exports.getServicesRentals = (req, res) => {
  fetchTopRatedByCategory("Services & Car Rentals", res);
};


exports.getForYouFeed = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await User.findById(userId)
      .select('tags categories savedPlaces followers following')
      .populate('savedPlaces', 'name category subcategories rating priceLevel profilePicture');

    // 1. Extract user interests
    const userTags = (user.tags || []).map(t => t.toLowerCase());
    const userCategories = (user.categories || []).map(c => c.category || c);

    // 2. Time-based logic
    const hour = new Date().getHours();
    const isMorning = hour >= 6 && hour < 11;
    const isAfternoon = hour >= 11 && hour < 17;
    const isEvening = hour >= 17 && hour < 22;
    const isNight = hour >= 22 || hour < 6;

    const timeBoost = [];
    if (isMorning) timeBoost.push("Breakfast & Brunch", "Cafés & Coffee Shops");
    if (isAfternoon) timeBoost.push("Lunch", "Quick Bites");
    if (isEvening) timeBoost.push("Fine Dining", "Romantic Dining");
    if (isNight) timeBoost.push("Nightclubs & Party Hubs", "Bars & Lounges", "Live Music Venues");

    // 3. Trending places (last 7 days, high activity)
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const trendingPlaces = await Place.find({
      createdAt: { $gte: oneWeekAgo },
      rating: { $gte: 4.0 }
    })
      .sort({ followersCount: -1, rating: -1 })
      .limit(30)
      .select('_id');

    const trendingIds = trendingPlaces.map(p => p._id);

    // 4. Build recommendation pipeline
    const matchStage = {
      $match: {
        rating: { $gte: 4.0 },
        $or: [
          { tags: { $in: userTags } },
          { category: { $in: userCategories } },
          { subcategories: { $in: timeBoost } },
          { _id: { $in: trendingIds } },
          { _id: { $in: user.savedPlaces.map(s => s._id) } } // Saved places get boost
        ]
      }
    };

    const pipeline = [
      matchStage,
      {
        $addFields: {
          score: {
            $add: [
              // User's explicit interests = highest priority
              { $cond: [{ $in: ["$category", userCategories] }, 50, 0] },
              { $cond: [{ $in: ["$tags", userTags] }, 40, 0] },

              // Time of day boost
              { $cond: [{ $in: ["$subcategories", timeBoost] }, 30, 0] },

              // Trending boost
              { $cond: [{ $in: ["$_id", trendingIds] }, 25, 0] },

              // Saved places = strong signal
              { $cond: [{ $in: ["$_id", user.savedPlaces.map(s => s._id)] }, 35, 0] },

              // General quality
              { $multiply: ["$rating", 8] },
              { $divide: ["$followersCount", 100] }
            ]
          }
        }
      },
      {
        $sort: { score: -1 }
      },
      {
        $limit: 30
      },
      {
        $project: {
          name: 1,
          city: 1,
          rating: 1,
          priceLevel: 1,
          profilePicture: 1,
          images: 1,
          overview: 1,
          pricing: 1,
          tags: 1,
          followersCount: 1,
          website: 1,
          phone: 1,
          score: 1 // Remove in production if you don't want to expose
        }
      }
    ];

    const recommended = await Place.aggregate(pipeline);

    // If not enough, fall back to high-rated popular places
    if (recommended.length < 10) {
      const fallback = await Place.find({ rating: { $gte: 4.3 } })
        .sort({ followersCount: -1 })
        .limit(20)
        .lean();

      const combined = [...recommended, ...fallback.filter(f => !recommended.find(r => r._id.toString() === f._id.toString()))].slice(0, 20);
      return res.status(200).json({
        success: true,
        message: "Personalized For You feed",
        count: combined.length,
        data: combined
      });
    }

    res.status(200).json({
      success: true,
      message: "Your personalized For You feed",
      count: recommended.length,
      data: recommended
    });

  } catch (error) {
    console.error("For You feed error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate personalized feed"
    });
  }
};

exports.likePlace = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) return res.status(404).json({ msg: 'Place not found' });

    const userId = req.user._id;
    const alreadyLiked = place.likedBy.includes(userId);

    if (alreadyLiked) {
      // Unlike
      place.likedBy.pull(userId);
      place.likesCount -= 1;
    } else {
      // Like
      place.likedBy.push(userId);
      place.likesCount += 1;
    }

    await place.save();

    // This is what you wanted — clear, consistent state
    res.json({
      isLiked: !alreadyLiked,     // true = now liked, false = now unliked
      likesCount: place.likesCount
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
};

// Reusable function — fetches ALL places in a subcategory
const fetchPlacesBySubcategory = async (subcategoryName, req, res) => {
  try {
    const { city, page = 1, limit = 30 } = req.query;
    const decodedSubcategory = decodeURIComponent(subcategoryName);

    const query = { subcategories: decodedSubcategory };
    if (city) query.city = city;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [places, total] = await Promise.all([
      Place.find(query)
        .select('name city rating priceLevel profilePicture images overview googleReviews pricing types subcategory category website phone formattedAddress')
        .sort({ followersCount: -1, rating: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Place.countDocuments(query)
    ]);

    const totalPages = Math.ceil(total / parseInt(limit));

    res.status(200).json({
      success: true,
      subcategory: decodedSubcategory,
      city: city || "All Cities",
      count: places.length,
      // total,
      // pagination: {
      //   currentPage: parseInt(page),
      //   totalPages,
      //   totalItems: total,
      //   hasNext: parseInt(page) < totalPages,
      //   hasPrev: parseInt(page) > 1,
      //   limit: parseInt(limit)
      // },
      data: places
    });

  } catch (error) {
    console.error(`Error fetching ${subcategoryName}:`, error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};

// Individual endpoints — one for each subcategory
exports.getTraditionalBuka = (req, res) => fetchPlacesBySubcategory("Traditional Nigerian Kitchens (Buka)", req, res);
exports.getBreakfastBrunch = (req, res) => fetchPlacesBySubcategory("Breakfast & Brunch", req, res);
exports.getRestaurantsEateries = (req, res) => fetchPlacesBySubcategory("Restaurants & Eateries", req, res);
exports.getStreetFood = (req, res) => fetchPlacesBySubcategory("Street Food & Night Bites", req, res);
exports.getQuickBites = (req, res) => fetchPlacesBySubcategory("Quick Bites & Snacks", req, res);
exports.getFineDining = (req, res) => fetchPlacesBySubcategory("Fine Dining", req, res);
exports.getRomanticDining = (req, res) => fetchPlacesBySubcategory("Romantic Dining", req, res);
exports.getBuffetLounge = (req, res) => fetchPlacesBySubcategory("Buffet & Lounge Dining", req, res);
exports.getFastFood = (req, res) => fetchPlacesBySubcategory("Fast Food & Takeout", req, res);
exports.getCafesCoffee = (req, res) => fetchPlacesBySubcategory("Cafés & Coffee Shops", req, res);
exports.getBBQGrill = (req, res) => fetchPlacesBySubcategory("BBQ & Grill Houses", req, res);
exports.getSpicyFood = (req, res) => fetchPlacesBySubcategory("Spicy Food Spots", req, res);
exports.getSuyaGrills = (req, res) => fetchPlacesBySubcategory("Suya & Grills", req, res);
exports.getSeafood = (req, res) => fetchPlacesBySubcategory("Seafood Restaurants", req, res);
exports.getAsianFusion = (req, res) => fetchPlacesBySubcategory("Asian & Fusion Cuisine", req, res);
exports.getBurgerWrapSandwichSpots = (req, res) => fetchPlacesBySubcategory("Burgers, Wraps & Sandwiches Spots", req, res);
exports.getAllYouCanEatBuffets = (req, res) => fetchPlacesBySubcategory("All You Can Eat Buffets", req, res);

exports.getNightclubs = (req, res) => fetchPlacesBySubcategory("Nightclubs & Party Hubs", req, res);
exports.getBarsLounges = (req, res) => fetchPlacesBySubcategory("Bars & Lounges", req, res);
exports.getVIPLounges = (req, res) => fetchPlacesBySubcategory("VIP Lounges", req, res);
exports.getLiveMusic = (req, res) => fetchPlacesBySubcategory("Live Music Venues", req, res);
exports.getRooftopSpots = (req, res) => fetchPlacesBySubcategory("Rooftop & Open-Air Spots", req, res);
exports.getCocktailBars = (req, res) => fetchPlacesBySubcategory("Cocktail & Mixology Bars", req, res);
exports.getThemedVenues = (req, res) => fetchPlacesBySubcategory("Themed Party Venues", req, res);
exports.getFestivalsNightEvents = (req, res) => fetchPlacesBySubcategory("Festivals & Night Events", req, res);
exports.getLateNightFoodSpots = (req, res) => fetchPlacesBySubcategory("Late-Night Food Spots", req, res);
exports.getKaraokeOpenMics = (req, res) => fetchPlacesBySubcategory("Karaoke & Open Mics", req, res);
exports.getArcadesFunHubs = (req, res) => fetchPlacesBySubcategory("Arcades & Fun Hubs", req, res);


exports.getBudgetShortlets = (req, res) => fetchPlacesBySubcategory("Budget Shortlets", req, res);
exports.getAirbnbShortlets = (req, res) => fetchPlacesBySubcategory("Airbnb & Short-Term Rentals", req, res);
exports.getServicedShortlets = (req, res) => fetchPlacesBySubcategory("Serviced Shortlets", req, res);
exports.getLuxuryShortlets = (req, res) => fetchPlacesBySubcategory("VIP & Luxury Shortlets", req, res);
exports.getBeachfrontVillas = (req, res) => fetchPlacesBySubcategory("Beachfront Villas", req, res);
exports.getCoupleStays = (req, res) => fetchPlacesBySubcategory("Couple-Friendly Stays", req, res);
exports.getServicedApartments = (req, res) => fetchPlacesBySubcategory("Serviced Apartments", req, res);
exports.getFamilyFriendlyShortlets = (req, res) => fetchPlacesBySubcategory("Family-Friendly Shortlets", req, res);
exports.getLongTermRentals = (req, res) => fetchPlacesBySubcategory("Long-Term Rentals", req, res);

exports.getGroceries = (req, res) => fetchPlacesBySubcategory("Groceries & Essentials", req, res);
exports.getWomensFashion = (req, res) => fetchPlacesBySubcategory("Women’s Fashion", req, res);
exports.getMensFashion = (req, res) => fetchPlacesBySubcategory("Men's Fashion", req, res);
exports.getFootwear = (req, res) => fetchPlacesBySubcategory("Footwear & Shoes", req, res);
exports.getElectronics = (req, res) => fetchPlacesBySubcategory("Electronics & Gadgets", req, res);
exports.getBeautyCare = (req, res) => fetchPlacesBySubcategory("Beauty & Personal Care", req, res);
exports.getBagsAccessories = (req, res) => fetchPlacesBySubcategory("Bags & Accessories", req, res);
exports.getActivewearFitnessGear = (req, res) => fetchPlacesBySubcategory("Activewear & Fitness Gear", req, res);
exports.getHomeAppliancesElectronics = (req, res) => fetchPlacesBySubcategory("Home Appliances & Electronics", req, res);
exports.getFoodDrinksMarketplace = (req, res) => fetchPlacesBySubcategory("Food & Drinks Marketplace", req, res);
exports.getKidsItemsToys = (req, res) => fetchPlacesBySubcategory("Kids’ Items & Toys", req, res);
exports.getTravelLuggage = (req, res) => fetchPlacesBySubcategory("Travel & Luggage", req, res);
exports.getDesignerLuxuryFashion = (req, res) => fetchPlacesBySubcategory("Designer & Luxury Fashion", req, res);
exports.getJewelryWatches = (req, res) => fetchPlacesBySubcategory("Jewelry & Watches", req, res);

exports.getFamilyFun = (req, res) => fetchPlacesBySubcategory("Family Fun Spots", req, res);
exports.getCinemas = (req, res) => fetchPlacesBySubcategory("Cinemas & Movie Experiences", req, res);
exports.getConcerts = (req, res) => fetchPlacesBySubcategory("Live Music & Concerts", req, res);
exports.getKaraoke = (req, res) => fetchPlacesBySubcategory("Karaoke & Open Mic Nights", req, res);
exports.getArtGalleries = (req, res) => fetchPlacesBySubcategory("Art Galleries & Creative Spaces", req, res);
exports.getSipPaint = (req, res) => fetchPlacesBySubcategory("Sip & Paint", req, res);
exports.getAdventureThrillParks = (req, res) => fetchPlacesBySubcategory("Adventure & Thrill Parks", req, res);
exports.getEventsFestivals = (req, res) => fetchPlacesBySubcategory("Events & Festivals", req, res);
exports.getBeachWaterfrontActivities = (req, res) => fetchPlacesBySubcategory("Beach & Waterfront Activities", req, res);
exports.getFoodCulinaryExperiences = (req, res) => fetchPlacesBySubcategory("Food & Culinary Experiences", req, res);
exports.getWellnessChillSpots = (req, res) => fetchPlacesBySubcategory("Wellness & Chill Spots", req, res);
exports.getCreativeHobbyClasses = (req, res) => fetchPlacesBySubcategory("Creative Hobby Classes", req, res);
exports.getUrbanExtremeSports = (req, res) => fetchPlacesBySubcategory("Urban & Extreme Sports", req, res);
exports.getGamingEsportsArenas = (req, res) => fetchPlacesBySubcategory("Gaming & Esports Arenas", req, res);
exports.getCultureHeritageSites = (req, res) => fetchPlacesBySubcategory("Culture & Heritage Sites", req, res);
exports.getFishingWaterActivities = (req, res) => fetchPlacesBySubcategory("Fishing & Water Activities", req, res);
exports.getFitnessWellnessFestivals = (req, res) => fetchPlacesBySubcategory("Fitness & Wellness Festivals", req, res);
exports.getCampingGlamping = (req, res) => fetchPlacesBySubcategory("Camping & Glamping", req, res);
exports.getFoodDrinkFestivals = (req, res) => fetchPlacesBySubcategory("Food & Drink Festivals", req, res);

exports.getCarRentals = (req, res) => fetchPlacesBySubcategory("Car Rentals", req, res);
exports.getCatering = (req, res) => fetchPlacesBySubcategory("Catering & Food Services", req, res);
exports.getEventEquipment = (req, res) => fetchPlacesBySubcategory("Event Equipment Rentals", req, res);
exports.getPhotography = (req, res) => fetchPlacesBySubcategory("Photography & Videography", req, res);
exports.getHomeCleaning = (req, res) => fetchPlacesBySubcategory("Home Cleaning & Helpers", req, res);
exports.getBeautyGrooming = (req, res) => fetchPlacesBySubcategory("Beauty & Grooming", req, res);
exports.getDeliveryLogistics = (req, res) => fetchPlacesBySubcategory("Delivery & Logistics", req, res);
exports.getDJEntertainment = (req, res) => fetchPlacesBySubcategory("DJ & Entertainment", req, res);
exports.getSecurityBodyguardServices = (req, res) => fetchPlacesBySubcategory("Security & Bodyguard Services", req, res);
exports.getDomesticHelpErrands = (req, res) => fetchPlacesBySubcategory("Domestic Help & Errands", req, res);
exports.getTechnicalFixersHandymen = (req, res) => fetchPlacesBySubcategory("Technical Fixers & Handymen", req, res);
exports.getPartySuppliesRentals = (req, res) => fetchPlacesBySubcategory("Party Supplies & Rentals", req, res);
exports.getCarWashAutoCare = (req, res) => fetchPlacesBySubcategory("Car Wash & Auto Care", req, res);
// routes/places.js
const express = require('express');
const router = express.Router();
const placeController = require('../controllers/placeController.js');
const auth = require('../middlewares/auth.js');
const makeMissing = (name) => (req, res) => {
  console.error(`Missing route handler: ${name}`);
  res.status(501).json({ success: false, message: `Handler ${name} not implemented` });
};

const {
  getForYouFeed = makeMissing('getForYouPlaces'),
  getFoodDining = makeMissing('getFoodDining'),
  getNightlife = makeMissing('getNightlife'),
  getHotelsStays = makeMissing('getHotelsStays'),
  getOnlineShopping = makeMissing('getOnlineShopping'),
  getSocialOutings = makeMissing('getSocialOutings'),
  getServicesRentals = makeMissing('getServicesRentals'),

  getTraditionalBuka = makeMissing('getTraditionalBuka'),
  getBreakfastBrunch = makeMissing('getBreakfastBrunch'),
  getRestaurantsEateries = makeMissing('getRestaurantsEateries'),
  getStreetFood = makeMissing('getStreetFood'),
  getQuickBites = makeMissing('getQuickBites'),
  getFineDining = makeMissing('getFineDining'),
  getRomanticDining = makeMissing('getRomanticDining'),
  getBuffetLounge = makeMissing('getBuffetLounge'),
  getFastFood = makeMissing('getFastFood'),
  getCafesCoffee = makeMissing('getCafesCoffee'),
  getBBQGrill = makeMissing('getBBQGrill'),
  getSpicyFood = makeMissing('getSpicyFood'),
  getSuyaGrills = makeMissing('getSuyaGrills'),
  getSeafood = makeMissing('getSeafood'),
  getAsianFusion = makeMissing('getAsianFusion'),
  getBurgerWrapSandwichSpots = makeMissing('getBurgerWrapSandwichSpots'),
  getLateNightTakeout = makeMissing('getLateNightTakeout'),
  getBakeryPastryShops = makeMissing('getBakeryPastryShops'),
  getBrunchChillCafes = makeMissing('getBrunchChillCafes'),
  getAllYouCanEatBuffets = makeMissing('getAllYouCanEatBuffets'),
  getShawarmaGrillSnacks = makeMissing('getShawarmaGrillSnacks'),
  getCoastalSeafoodFlavors = makeMissing('getCoastalSeafoodFlavors'),

  getNightclubs = makeMissing('getNightclubs'),
  getBarsLounges = makeMissing('getBarsLounges'),
  getVIPLounges = makeMissing('getVIPLounges'),
  getLiveMusic = makeMissing('getLiveMusic'),
  getRooftopSpots = makeMissing('getRooftopSpots'),
  getCocktailBars = makeMissing('getCocktailBars'),
  getThemedVenues = makeMissing('getThemedVenues'),
  getFestivalsNightEvents = makeMissing('getFestivalsNightEvents'),
  getLateNightFoodSpots = makeMissing('getLateNightFoodSpots'),
  getKaraokeOpenMics = makeMissing('getKaraokeOpenMics'),
  getArcadesFunHubs = makeMissing('getArcadesFunHubs'),

  getBudgetShortlets = makeMissing('getBudgetShortlets'),
  getAirbnbShortlets = makeMissing('getAirbnbShortlets'),
  getServicedShortlets = makeMissing('getServicedShortlets'),
  getLuxuryShortlets = makeMissing('getLuxuryShortlets'),
  getBeachfrontVillas = makeMissing('getBeachfrontVillas'),
  getCoupleStays = makeMissing('getCoupleStays'),
  getServicedApartments = makeMissing('getServicedApartments'),
  getFamilyFriendlyShortlets = makeMissing('getFamilyFriendlyShortlets'),
  getLongTermRentals = makeMissing('getLongTermRentals'),

  getGroceries = makeMissing('getGroceries'),
  getWomensFashion = makeMissing('getWomensFashion'),
  getMensFashion = makeMissing('getMensFashion'),
  getFootwear = makeMissing('getFootwear'),
  getElectronics = makeMissing('getElectronics'),
  getBeautyCare = makeMissing('getBeautyCare'),
  getBagsAccessories = makeMissing('getBagsAccessories'),
  getActivewearFitnessGear = makeMissing('getActivewearFitnessGear'),
  getHomeAppliancesElectronics = makeMissing('getHomeAppliancesElectronics'),
  getFoodDrinksMarketplace = makeMissing('getFoodDrinksMarketplace'),
  getKidsItemsToys = makeMissing('getKidsItemsToys'),
  getTravelLuggage = makeMissing('getTravelLuggage'),
  getDesignerLuxuryFashion = makeMissing('getDesignerLuxuryFashion'),
  getJewelryWatches = makeMissing('getJewelryWatches'),

  getFamilyFun = makeMissing('getFamilyFun'),
  getCinemas = makeMissing('getCinemas'),
  getConcerts = makeMissing('getConcerts'),
  getKaraoke = makeMissing('getKaraoke'),
  getArtGalleries = makeMissing('getArtGalleries'),
  getSipPaint = makeMissing('getSipPaint'),
  getAdventureThrillParks = makeMissing('getAdventureThrillParks'),
  getEventsFestivals = makeMissing('getEventsFestivals'),
  getBeachWaterfrontActivities = makeMissing('getBeachWaterfrontActivities'),
  getFoodCulinaryExperiences = makeMissing('getFoodCulinaryExperiences'),
  getWellnessChillSpots = makeMissing('getWellnessChillSpots'),
  getCreativeHobbyClasses = makeMissing('getCreativeHobbyClasses'),
  getUrbanExtremeSports = makeMissing('getUrbanExtremeSports'),
  getGamingEsportsArenas = makeMissing('getGamingEsportsArenas'),
  getCultureHeritageSites = makeMissing('getCultureHeritageSites'),
  getFishingWaterActivities = makeMissing('getFishingWaterActivities'),
  getFitnessWellnessFestivals = makeMissing('getFitnessWellnessFestivals'),
  getCampingGlamping = makeMissing('getCampingGlamping'),
  getFoodDrinkFestivals = makeMissing('getFoodDrinkFestivals'),

  getCarRentals = makeMissing('getCarRentals'),
  getCatering = makeMissing('getCatering'),
  getEventEquipment = makeMissing('getEventEquipment'),
  getPhotography = makeMissing('getPhotography'),
  getHomeCleaning = makeMissing('getHomeCleaning'),
  getBeautyGrooming = makeMissing('getBeautyGrooming'),
  getDeliveryLogistics = makeMissing('getDeliveryLogistics'),
  getDJEntertainment = makeMissing('getDJEntertainment'),
  getSecurityBodyguardServices = makeMissing('getSecurityBodyguardServices'),
  getDomesticHelpErrands = makeMissing('getDomesticHelpErrands'),
  getTechnicalFixersHandymen = makeMissing('getTechnicalFixersHandymen'),
  getPartySuppliesRentals = makeMissing('getPartySuppliesRentals'),
  getCarWashAutoCare = makeMissing('getCarWashAutoCare')
  
} = placeController;


// /**
//  * @swagger
//  * tags:
//  *   - name: Places - Main Categories
//  *     description: Top 10 highest-rated places in each main category
//  *   - name: Places - Subcategories
//  *     description: Browse all places in a specific subcategory (with pagination & city filter)
//  */

/**
 * @swagger
 * components:
 *   schemas:
 *     Place:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         name:
 *           type: string
 *         city:
 *           type: string
 *         rating:
 *           type: number
 *         priceLevel:
 *           type: integer
 *         profilePicture:
 *           type: string
 *           format: url
 *         images:
 *           type: array
 *           items:
 *             type: string
 *             format: url
 *         overview:
 *           type: object
 *           properties:
 *             summary:
 *               type: string
 *             details:
 *               type: string
 *         pricing:
 *           type: object
 *           properties:
 *             minPrice:
 *               type: number
 *             maxPrice:
 *               type: number
 *             averagePrice:
 *               type: number
 *             currency:
 *               type: string
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *         followersCount:
 *           type: number
 *         website:
 *           type: string
 *         phone:
 *           type: string
 *     PaginatedPlaces:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *         subcategory:
 *           type: string
 *         city:
 *           type: string
 *         count:
 *           type: integer
 *         total:
 *           type: integer
 *         pagination:
 *           type: object
 *           properties:
 *             currentPage:
 *               type: integer
 *             totalPages:
 *               type: integer
 *             totalItems:
 *               type: integer
 *             hasNext:
 *               type: boolean
 *             hasPrev:
 *               type: boolean
 *             limit:
 *               type: integer
 *         data:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Place'
 */

/**
 * @swagger
 * /api/places/food-dining:
 *   get:
 *     summary: Top 10 Food & Dining places (4.0+ rating)
 *     tags: [Places - Main Categories]
 *     responses:
 *       200:
 *         description: Top-rated food & dining venues
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 category:
 *                   type: string
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Place'
 *
 * /api/places/nightlife-hotspots:
 *   get:
 *     summary: Top 10 Nightlife & Hotspots (4.0+ rating)
 *     tags: [Places - Main Categories]
 *     responses:
 *       200:
 *         description: Top-rated clubs, bars, and lounges
 *
 * /api/places/hotels-stays:
 *   get:
 *     summary: Top 10 Hotels & Stays (4.0+ rating)
 *     tags: [Places - Main Categories]
 *     responses:
 *       200:
 *         description: Top-rated hotels and shortlets
 *
 * /api/places/online-shopping:
 *   get:
 *     summary: Top 10 Online Shopping stores (4.0+ rating)
 *     tags: [Places - Main Categories]
 *     responses:
 *       200:
 *         description: Top-rated online stores
 *
 * /api/places/social-outings:
 *   get:
 *     summary: Top 10 Social & Outings venues (4.0+ rating)
 *     tags: [Places - Main Categories]
 *     responses:
 *       200:
 *         description: Top-rated cinemas, concerts, art spaces
 *
 * /api/places/services-car-rentals:
 *   get:
 *     summary: Top 10 Services & Car Rentals (4.0+ rating)
 *     tags: [Places - Main Categories]
 *     responses:
 *       200:
 *         description: Top-rated service providers
 */

/**
 * @swagger
 * /api/places/subcategory/{subcategoryName}:
 *   get:
 *     summary: Get all places in a specific subcategory
 *     description: |
 *       Fetch all businesses under a subcategory with optional city filter and pagination.
 *       Use URL-encoded names: `Fine%20Dining`, `Nightclubs%20&%20Party%20Hubs`
 *     tags: [Places - Subcategories]
 *     parameters:
 *       - in: path
 *         name: subcategoryName
 *         required: true
 *         description: URL-encoded subcategory (e.g., `Fine%20Dining`, `Suya%20&%20Grills`)
 *         schema:
 *           type: string
 *       - in: query
 *         name: city
 *         schema:
 *           type: string
 *         description: Filter by city (e.g., `Lagos`, `Abuja`)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: List of places in the subcategory
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedPlaces'
 */

/**
 * @swagger
 * /api/places/for-you:
 *   get:
 *     summary: Get personalized "For You" feed
 *     description: Returns a personalized list of businesses based on user's interests, saved places, time of day, and trending activity.
 *     tags: [For You]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved personalized feed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Your personalized For You feed"
 *                 count:
 *                   type: integer
 *                   example: 25
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       city:
 *                         type: string
 *                       rating:
 *                         type: number
 *                         format: float
 *                       priceLevel:
 *                         type: string
 *                       profilePicture:
 *                         type: string
 *                       images:
 *                         type: array
 *                         items:
 *                           type: string
 *                       overview:
 *                         type: object
 *                         properties:
 *                           summary:
 *                             type: string
 *                           details:
 *                             type: string
 *                       pricing:
 *                         type: object
 *                       tags:
 *                         type: array
 *                         items:
 *                           type: string
 *                       followersCount:
 *                         type: integer
 *                       website:
 *                         type: string
 *                       phone:
 *                         type: string
 *                       formattedAddress:
 *                         type: string
 *                       category:
 *                         type: string
 *                       subcategories:
 *                         type: array
 *                         items:
 *                           type: string
 *       401:
 *         description: Unauthorized - No token provided
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Server error
 */
router.get('/for-you', auth, getForYouFeed);

/**
 * @swagger
 * /api/places/traditional-buka:
 *   get:
 *     summary: All Traditional Nigerian Kitchens (Buka)
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/breakfast-brunch:
 *   get:
 *     summary: All Breakfast & Brunch spots
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/restaurants-eateries:
 *   get:
 *     summary: All Restaurants & Eateries
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/street-food:
 *   get:
 *     summary: All Street Food & Night Bites
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/quick-bites:
 *   get:
 *     summary: All Quick Bites & Snacks
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/fine-dining:
 *   get:
 *     summary: All Fine Dining restaurants
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/romantic-dining:
 *   get:
 *     summary: All Romantic Dining venues
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/buffet-lounge:
 *   get:
 *     summary: All Buffet & Lounge Dining
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/fast-food:
 *   get:
 *     summary: All Fast Food spots
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/cafes-coffee:
 *   get:
 *     summary: All Cafés & Coffee Shops
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/bbq-grill:
 *   get:
 *     summary: All BBQ & Grill Houses
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/spicy-food:
 *   get:
 *     summary: All Spicy Food Hotspots
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/suya-grills:
 *   get:
 *     summary: All Suya & Grills
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/seafood:
 *   get:
 *     summary: All Seafood Restaurants
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/asian-fusion:
 *   get:
 *     summary: All Asian & Fusion Cuisine
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/burger-wrap-sandwich-spots:
 *   get:
 *     summary: All Burger, Wrap & Sandwich Spots
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/late-night-takeout:
 *   get:
 *     summary: All Late-Night Takeout
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/bakery-pastry-shops:
 *   get:
 *     summary: All Bakery & Pastry Shops
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/brunch-chill-cafes:
 *   get:
 *     summary: All Brunch & Chill Cafés
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/all-you-can-eat-buffets:
 *   get:
 *     summary: All All-You-Can-Eat Buffets
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/shawarma-grill-snacks:
 *   get:
 *     summary: All Shawarma & Grill Snacks
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/coastal-seafood-flavors:
 *   get:
 *     summary: All Coastal & Seafood Flavors
 *     tags: [Food & Dining]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/nightclubs:
 *   get:
 *     summary: All Nightclubs & Party Hubs
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/bars-lounges:
 *   get:
 *     summary: All Bars & Lounges
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/vip-lounges:
 *   get:
 *     summary: All VIP Lounges
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/live-music:
 *   get:
 *     summary: All Live Music Venues
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/rooftop-spots:
 *   get:
 *     summary: All Rooftop Spots
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/cocktail-bars:
 *   get:
 *     summary: All Cocktail Bars
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/themed-venues:
 *   get:
 *     summary: All Themed Venues
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/festivals-night-events:
 *   get:
 *     summary: All Festivals & Night Events
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/late-night-food-spots:
 *   get:
 *     summary: All Late-Night Food Spots
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/karaoke-open-mics:
 *   get:
 *     summary: All Karaoke & Open Mics
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/arcades-fun-hubs:
 *   get:
 *     summary: All Arcades & Fun Hubs
 *     tags: [Nightlife & Hotspots]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/budget-shortlets:
 *   get:
 *     summary: All Budget Shortlets
 *     tags: [Hotels & Stays]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/airbnb-shortlets:
 *   get:
 *     summary: All Airbnb Shortlets
 *     tags: [Hotels & Stays]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/serviced-shortlets:
 *   get:
 *     summary: All Serviced Shortlets
 *     tags: [Hotels & Stays]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/luxury-shortlets:
 *   get:
 *     summary: All Luxury Shortlets
 *     tags: [Hotels & Stays]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/beachfront-villas:
 *   get:
 *     summary: All Beachfront Villas
 *     tags: [Hotels & Stays]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/couple-stays:
 *   get:
 *     summary: All Couple Stays
 *     tags: [Hotels & Stays]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/serviced-apartments:
 *   get:
 *     summary: All Serviced Apartments
 *     tags: [Hotels & Stays]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/family-friendly-shortlets:
 *   get:
 *     summary: All Family-Friendly Shortlets
 *     tags: [Hotels & Stays]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/long-term-rentals:
 *   get:
 *     summary: All Long-Term Rentals
 *     tags: [Hotels & Stays]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/groceries:
 *   get:
 *     summary: All Groceries Stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/womens-fashion:
 *   get:
 *     summary: All Women's Fashion Stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/mens-fashion:
 *   get:
 *     summary: All Men's Fashion Stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/footwear:
 *   get:
 *     summary: All Footwear Stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/electronics:
 *   get:
 *     summary: All Electronics stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/beauty-care:
 *   get:
 *     summary: All Beauty & Care stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/bags-accessories:
 *   get:
 *     summary: All Bags & Accessories stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/activewear-fitness-gear:
 *   get:
 *     summary: All Activewear & Fitness Gear stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/home-appliances-electronics:
 *   get:
 *     summary: All Home Appliances & Electronics stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/food-drinks-marketplace:
 *   get:
 *     summary: All Food & Drinks Marketplaces
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/kids-items-toys:
 *   get:
 *     summary: All Kids’ Items & Toys Stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/travel-luggage:
 *   get:
 *     summary: All Travel & Luggage Stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/designer-luxury-fashion:
 *   get:
 *     summary: All Designer & Luxury Fashion Stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/jewelry-watches:
 *   get:
 *     summary: All Jewelry & Watches Stores
 *     tags: [Online Shopping]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/family-fun:
 *   get:
 *     summary: All Family Fun & Entertainment
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/cinemas:
 *   get:
 *     summary: All Cinemas & Movie Theatres
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/concerts:
 *   get:
 *     summary: All Concerts & Live Shows
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/karaoke:
 *   get:
 *     summary: All Karaoke Spots
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/art-galleries:
 *   get:
 *     summary: All Art Galleries & Studios
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/sip-paint:
 *   get:
 *     summary: All Sip & Paint Experiences
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/adventure-thrill-parks:
 *   get:
 *     summary: All Adventure & Thrill Parks
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/events-festivals:
 *   get:
 *     summary: All Events & Festivals
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/beach-waterfront-activities:
 *   get:
 *     summary: All Beach & Waterfront Activities
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/food-culinary-experiences:
 *   get:
 *     summary: All Food & Culinary Experiences
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/wellness-chill-spots:
 *   get:
 *     summary: All Wellness & Chill Spots
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/creative-hobby-classes:
 *   get:
 *     summary: All Creative Hobby Classes
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/urban-extreme-sports:
 *   get:
 *     summary: All Urban & Extreme Sports
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/gaming-esports-arenas:
 *   get:
 *     summary: All Gaming & Esports Arenas
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/culture-heritage-sites:
 *   get:
 *     summary: All Culture & Heritage Sites
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/fishing-water-activities:
 *   get:
 *     summary: All Fishing & Water Activities
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/fitness-wellness-festivals:
 *   get:
 *     summary: All Fitness & Wellness Festivals
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/camping-glamping:
 *   get:
 *     summary: All Camping & Glamping Spots
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/food-drink-festivals:
 *   get:
 *     summary: All Food & Drink Festivals
 *     tags: [Social & Outings]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/car-rentals:
 *   get:
 *     summary: All Car Rentals
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/catering:
 *   get:
 *     summary: All Catering Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/event-equipment:
 *   get:
 *     summary: All Event Equipment Rentals
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/photography:
 *   get:
 *     summary: All Photography Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/home-cleaning:
 *   get:
 *     summary: All Home Cleaning Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/beauty-grooming:
 *   get:
 *     summary: All Beauty & Grooming Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/delivery-logistics:
 *   get:
 *     summary: All Delivery & Logistics Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/dj-entertainment:
 *   get:
 *     summary: All DJ & Entertainment Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/security-bodyguard-services:
 *   get:
 *     summary: All Security & Bodyguard Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/domestic-help-errands:
 *   get:
 *     summary: All Domestic Help & Errands Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/technical-fixers-handymen:
 *   get:
 *     summary: All Technical Fixers & Handymen Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/party-supplies-rentals:
 *   get:
 *     summary: All Party Supplies & Rentals
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 *
 * /api/places/car-wash-auto-care:
 *   get:
 *     summary: All Car Wash & Auto Care Services
 *     tags: [Services & Rentals]
 *     responses:
 *       200:
 *         $ref: '#/components/schemas/PaginatedPlaces'
 */

// Premium endpoints — 10 top-rated places per category
router.get('/for-you', getForYouFeed);

router.get('/food-dining', getFoodDining);
router.get('/nightlife-hotspots', getNightlife);
router.get('/hotels-stays', getHotelsStays);
router.get('/online-shopping', getOnlineShopping);
router.get('/social-outings', getSocialOutings);
router.get('/services-car-rentals', getServicesRentals);

router.get('/traditional-buka', getTraditionalBuka);
router.get('/breakfast-brunch', getBreakfastBrunch);
router.get('/restaurants-eateries', getRestaurantsEateries);
router.get('/street-food', getStreetFood);
router.get('/quick-bites', getQuickBites);
router.get('/fine-dining', getFineDining);
router.get('/romantic-dining', getRomanticDining);
router.get('/buffet-lounge', getBuffetLounge);
router.get('/fast-food', getFastFood);
router.get('/cafes-coffee', getCafesCoffee);
router.get('/bbq-grill', getBBQGrill);
router.get('/spicy-food', getSpicyFood);
router.get('/suya-grills', getSuyaGrills);
router.get('/seafood', getSeafood);
router.get('/asian-fusion', getAsianFusion);
router.get('/burger-wrap-sandwich-spots', getBurgerWrapSandwichSpots);
router.get('/late-night-takeout', getLateNightTakeout);
router.get('/bakery-pastry-shops', getBakeryPastryShops);
router.get('/brunch-chill-cafes', getBrunchChillCafes);
router.get('/all-you-can-eat-buffets', getAllYouCanEatBuffets);
router.get('/shawarma-grill-snacks', getShawarmaGrillSnacks);
router.get('/coastal-seafood-flavors', getCoastalSeafoodFlavors);

router.get('/nightclubs', getNightclubs);
router.get('/bars-lounges', getBarsLounges);
router.get('/vip-lounges', getVIPLounges);
router.get('/live-music', getLiveMusic);
router.get('/rooftop-spots', getRooftopSpots);
router.get('/cocktail-bars', getCocktailBars);
router.get('/themed-venues', getThemedVenues);
router.get('/festivals-night-events', getFestivalsNightEvents);
router.get('/late-night-food-spots', getLateNightFoodSpots);
router.get('/karaoke-open-mics', getKaraokeOpenMics);
router.get('/arcades-fun-hubs', getArcadesFunHubs);

router.get('/budget-shortlets', getBudgetShortlets);
router.get('/airbnb-shortlets', getAirbnbShortlets);
router.get('/serviced-shortlets', getServicedShortlets);
router.get('/luxury-shortlets', getLuxuryShortlets);
router.get('/beachfront-villas', getBeachfrontVillas);
router.get('/couple-stays', getCoupleStays);
router.get('/serviced-apartments', getServicedApartments);
router.get('/family-friendly-shortlets', getFamilyFriendlyShortlets);
router.get('/long-term-rentals', getLongTermRentals);

router.get('/groceries', getGroceries);
router.get('/womens-fashion', getWomensFashion);
router.get('/mens-fashion', getMensFashion);
router.get('/footwear', getFootwear);
router.get('/electronics', getElectronics);
router.get('/beauty-care', getBeautyCare);
router.get('/bags-accessories', getBagsAccessories);
router.get('/activewear-fitness-gear', getActivewearFitnessGear);
router.get('/home-appliances-electronics', getHomeAppliancesElectronics);
router.get('/food-drinks-marketplace', getFoodDrinksMarketplace);
router.get('/kids-items-toys', getKidsItemsToys);
router.get('/travel-luggage', getTravelLuggage);
router.get('/designer-luxury-fashion', getDesignerLuxuryFashion);
router.get('/jewelry-watches', getJewelryWatches);

router.get('/family-fun', getFamilyFun);
router.get('/cinemas', getCinemas);
router.get('/concerts', getConcerts);
router.get('/karaoke', getKaraoke);
router.get('/art-galleries', getArtGalleries);
router.get('/sip-paint', getSipPaint);
router.get('/adventure-thrill-parks', getAdventureThrillParks);
router.get('/events-festivals', getEventsFestivals);
router.get('/beach-waterfront-activities', getBeachWaterfrontActivities);
router.get('/food-culinary-experiences', getFoodCulinaryExperiences);
router.get('/wellness-chill-spots', getWellnessChillSpots);
router.get('/creative-hobby-classes', getCreativeHobbyClasses);
router.get('/urban-extreme-sports', getUrbanExtremeSports);
router.get('/gaming-esports-arenas', getGamingEsportsArenas);
router.get('/culture-heritage-sites', getCultureHeritageSites);
router.get('/fishing-water-activities', getFishingWaterActivities);
router.get('/fitness-wellness-festivals', getFitnessWellnessFestivals);
router.get('/camping-glamping', getCampingGlamping);
router.get('/food-drink-festivals', getFoodDrinkFestivals);

router.get('/car-rentals', getCarRentals);
router.get('/catering', getCatering);
router.get('/event-equipment', getEventEquipment);
router.get('/photography', getPhotography);
router.get('/home-cleaning', getHomeCleaning);
router.get('/beauty-grooming', getBeautyGrooming);
router.get('/delivery-logistics', getDeliveryLogistics);
router.get('/dj-entertainment', getDJEntertainment);
router.get('/security-bodyguard-services', getSecurityBodyguardServices);
router.get('/domestic-help-errands', getDomesticHelpErrands);
router.get('/technical-fixers-handymen', getTechnicalFixersHandymen);
router.get('/party-supplies-rentals', getPartySuppliesRentals);
router.get('/car-wash-auto-care', getCarWashAutoCare);

/**
 * @swagger
 * /api/places/{id}/like:
 *   post:
 *     summary: Toggle Like / Favorite a place
 *     description: If the user has already liked the place → removes the like (unlike). Otherwise → adds the like and shows it in Favorites tab.
 *     tags: [Favorites & Likes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: id of the place (e.g., 6929b476134ae057efd5781a)
 *     responses:
 *       200:
 *         description: Like status toggled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 liked:
 *                   type: boolean
 *                   example: true
 *                 likesCount:
 *                   type: integer
 *                   example: 157
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: Place not found
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/:id/like', auth, placeController.likePlace);

module.exports = router;
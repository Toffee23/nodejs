const Place = require('../models/placeModel.js');

const PLACE_SELECT_FIELDS = 'name city rating priceLevel profilePicture images overview googleReviews pricing types subcategories category website phone formattedAddress';

// ──────────────────────────────────────────────────────────────
// Professional neutral feedback (random) feedback
// ──────────────────────────────────────────────────────────────
const PROFESSIONAL_FEEDBACK = {
  positive: [
    "Customers appreciate the high quality and attention to detail.",
    "Excellent customer service and very professional staff.",
    "Great value for money — highly satisfied with the experience.",
    "Fast and efficient service, even during peak hours.",
    "Products/services consistently meet or exceed expectations.",
    "Reliable and punctual — delivers as promised every time.",
    "Many customers say this is their go-to spot in the area.",
    "Smooth process with clear communication.",
    "Premium experience from start to finish.",
    "Well-organized and professionally managed.",
    "Customers love the consistency in quality and service.",
    "Highly recommended by regulars and first-time visitors alike."
  ],
  negative: [
    "Some customers experienced longer-than-expected wait times.",
    "Occasional delays in response time from customer support.",
    "Some felt the pricing was slightly on the higher side.",
    "Minor feedback about availability during peak hours.",
    "A few customers suggested clearer signage or directions.",
    "Service was good but could be faster during rush hours.",
    "Some wished for more variety in options."
  ]
};

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ──────────────────────────────────────────────────────────────
// Category → keyword map (for smart intent detection)
// ──────────────────────────────────────────────────────────────
const GEMFINDS_CATEGORIES = {
  "Food & Dining": ["buka","restaurant","eatery","shawarma","suya","pizza","burger","rice","amala","pepper soup","breakfast","brunch","cafés","coffee","fast food","grill","seafood","bakery","pastry","fine dining","buffet","street food","late night","snacks"],
  "Online Shopping": ["shop","store","fashion","clothes","shoes","bag","jewelry","electronics","gadgets","phone","laptop","beauty","makeup","skincare","perfume","fragrance","groceries","kids","toys","home appliances"],
  "Social & Outings": ["event","festival","beach","cinema","karaoke","concert","gaming","art gallery","camping","adventure","family fun","wellness","hobby"],
  "Hotels & Stays": ["hotel","shortlet","airbnb","lodge","apartment","villa","stay","accommodation","serviced","budget","luxury","couple","family"],
  "Services & Car Rentals": ["car rental","hire car","driver","catering","dj","photographer","cleaning","laundry","handyman","delivery","logistics","security","event planner"],
  "Nightlife & Hotspots": ["club","bar","lounge","nightclub","party","vip","cocktail","shisha","rooftop","live music","karaoke","arcade"]
};

const detectIntent = (term) => {
  const lower = term.toLowerCase();
  for (const [category, keywords] of Object.entries(GEMFINDS_CATEGORIES)) {
    if (keywords.some(kw => lower.includes(kw))) {
      return { category };
    }
  }
  return null;
};

// ──────────────────────────────────────────────────────────────
// Fuzzy match (typo tolerant)
// ──────────────────────────────────────────────────────────────
const fuzzyMatch = (text = '', term = '') => {
  if (!text || !term) return false;
  const t = text.toString().toLowerCase().replace(/[^a-z0-9]/g, '');
  const q = term.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (t.includes(q)) return true;

  const corrections = { perfum:'perfume', parfum:'perfume', fragance:'fragrance', shawama:'shawarma', swarma:'shawarma', bukka:'buka', shortlet:'shortlet', airbn:'airbnb', saloon:'salon' };
  const corrected = corrections[q] || q;
  if (t.includes(corrected)) return true;

  const distance = (a, b) => {
    const matrix = Array(b.length+1).fill().map(()=>Array(a.length+1).fill(0));
    for(let i=0;i<=a.length;i++) matrix[0][i]=i;
    for(let j=0;j<=b.length;j++) matrix[j][0]=j;
    for(let j=1;j<=b.length;j++){
      for(let i=1;i<=a.length;i++){
        const cost = a[i-1]===b[j-1]?0:1;
        matrix[j][i] = Math.min(matrix[j-1][i]+1, matrix[j][i-1]+1, matrix[j-1][i-1]+cost);
      }
    }
    return matrix[b.length][a.length];
  };
  return distance(t,q)<=2 && q.length>=4;
};

// ──────────────────────────────────────────────────────────────
// MAIN SEARCH ENDPOINT
// ──────────────────────────────────────────────────────────────
exports.getBusinesses = async (req, res) => {
  try {
    const { q = '', location: explicitLocation } = req.query;
    if (!q?.trim()) {
      return res.status(400).json({ success: false, message: "Search query is required" });
    }

    const queryStr = q.trim();
    const lowerQuery = queryStr.toLowerCase();

    // Detect location like "in Lagos"
    const locationMatch = lowerQuery.match(/in\s+([a-zA-Z\s\-]+)$/i);
    const detectedLocation = locationMatch ? locationMatch[1]
      .replace(/abujaa*/gi,'Abuja')
      .replace(/lagosss*/gi,'Lagos')
      .replace(/portharcourt|phc|ph/gi,'Port Harcourt')
      .replace(/ibadan|ib/gi,'Ibadan')
      .trim()
      .split(' ')
      .map(w=>w.charAt(0).toUpperCase()+w.slice(1))
      .join(' ') : null;

    const searchLocation = explicitLocation || detectedLocation;

    // Clean search term
    let searchTerm = locationMatch ? queryStr.slice(0, locationMatch.index).trim() : queryStr;
    searchTerm = searchTerm.replace(/^(restaurants?|places?|shops?|best|top|good|near me|in)\s+/gi, '').trim() || "place";

    let places = [];

    // 1. Intent-based search
    const intent = detectIntent(searchTerm);
    if (intent) {
      const regex = new RegExp(searchTerm, 'i');
      const catRegex = new RegExp(intent.category, 'i');
      places = await Place.find({
        $and: [
          { $or: [{ category: catRegex }, { subcategories: regex }, { tags: { $in: [regex] } }, { name: regex }] },
          searchLocation ? { $or: [{ city: new RegExp(searchLocation,'i') }, { formattedAddress: new RegExp(searchLocation,'i') }] } : {}
        ].filter(Boolean)
      })
      .select(PLACE_SELECT_FIELDS)
      .sort({ rating: -1, followersCount: -1 })
      .lean();
    }

    // 2. General fallback
    if (places.length === 0) {
      const safeRegex = new RegExp(searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      places = await Place.find({
        $and: [
          { $or: [{ name: safeRegex }, { tags: { $in: [safeRegex] } }, { subcategories: safeRegex }] },
          searchLocation ? { city: new RegExp(searchLocation,'i') } : {}
        ].filter(Boolean)
      })
      .select(PLACE_SELECT_FIELDS)
      .sort({ rating: -1, followersCount: -1 })
      .lean();
    }

    // 3. Fuzzy rescue
    if (places.length === 0 && searchTerm.length > 3) {
      const likelyCat = intent ? new RegExp(intent.category,'i') : /.*/;
      const candidates = await Place.find({ category: likelyCat, rating: { $gte: 3 } })
        .select(PLACE_SELECT_FIELDS)
        .lean();

      places = candidates
        .filter(p => fuzzyMatch(p.name, searchTerm) ||
                     fuzzyMatch(p.subcategories?.join(' '), searchTerm) ||
                     fuzzyMatch(p.tags?.join(' '), searchTerm))
        .sort((a,b)=> (b.rating||0) - (a.rating||0));
    }

    // No results
    if (places.length === 0) {
      return res.json({
        success: true, query: q, detectedLocation: searchLocation, searchTerm,
        message: "No results found",
        data: {
          overview: { summary: `No places found for "${searchTerm}"${searchLocation?` in ${searchLocation}`:''}`, details: "Try broader terms like 'food', 'hotel', 'salon'" },
          generalReviews: { rating: 0, positiveFeedback: "", negativeFeedback: "" },
          pricing: { minPrice:0, maxPrice:0, averagePrice:0, currency:"NGN" },
          totalTopPicks: 0, topPicks: []
        }
      });
    }

    // ────── REAL PRICING CALCULATION ──────
    const validPricings = places
      .map(p => p.pricing)
      .filter(p => p && typeof p === 'object' && p.minPrice > 0);

    let pricingSummary = { minPrice:0, maxPrice:0, averagePrice:0, currency:"NGN" };

    if (validPricings.length > 0) {
      const mins = validPricings.map(p=>p.minPrice);
      const maxs = validPricings.map(p=>p.maxPrice || p.minPrice*2);
      const avgs = validPricings.map(p=>p.averagePrice || Math.round((p.minPrice + (p.maxPrice||p.minPrice))/2));

      pricingSummary = {
        minPrice: Math.min(...mins),
        maxPrice: Math.max(...maxs),
        averagePrice: Math.round(avgs.reduce((a,b)=>a+b,0)/avgs.length/1000)*1000,
        currency: "NGN"
      };
    } else if (places[0]?.pricing?.minPrice > 0) {
      const p = places[0].pricing;
      pricingSummary = { ...p, currency:"NGN" };
    }

    // Ensure subcategories is always array
    const cleanPlaces = places.map(p => ({
      ...p,
      subcategories: Array.isArray(p.subcategories) ? p.subcategories : (p.subcategories ? [p.subcategories] : [])
    }));

    const topPlace = cleanPlaces[0];
    const topPicks = cleanPlaces.slice(0,12);

    // ────── FINAL RESPONSE ──────
    res.json({
      success: true,
      query: q,
      detectedLocation: searchLocation,
      searchTerm,
      searchTerm,
      resultCount: places.length,
      data: {
        overview: {
          summary: topPlace.overview?.summary || `${topPlace.name} — Top ${searchTerm} in ${topPlace.city||'Nigeria'}`,
          details: topPlace.overview?.details || `Highly rated ${searchTerm} experience.`
        },
        generalReviews: {
          rating: Number((places.reduce((s,p)=>s+(p.rating||0),0)/places.length).toFixed(1)),
          positiveFeedback: randomItem(PROFESSIONAL_FEEDBACK.positive),
          negativeFeedback: randomItem(PROFESSIONAL_FEEDBACK.negative)
        },
        pricing: pricingSummary,     // ← Real prices now!
        totalTopPicks: places.length,
        topPicks
      }
    });

  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ success: false, message: "Search failed", error: err.message });
  }
};
require('dotenv').config();
const dotenv = require('dotenv');
dotenv.config({ path: './.env' });
const express = require('express');
const http = require('http');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { mongoConnection } = require('./configs/mongoConnect.js');
const swaggerUI = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger.config.js');
const {initializeSocket} = require('./utils/socketIO.js');
const {GoogleGenerativeAI} = require("@google/generative-ai")
const {Client} = require("@googlemaps/google-maps-services-js")


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MODEL_NAME = "gemini-2.0-flash";
const mapsClient = new Client({
    key: process.env.GOOGLE_MAPS_API_KEY,
    Promise: Promise
});

// --- Helper: Retry logic for Gemini ---
async function generateWithRetry(prompt, retries = 3) {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    for (let i = 0; i < retries; i++) {
        try {
        const result = await model.generateContent(prompt);
        return result.response.text();
        } catch (err) {
        if (err.message.includes("503") && i < retries - 1) {
            console.warn(`⚠️ Gemini overloaded — retrying (${i + 1}/${retries})...`);
            await new Promise((r) => setTimeout(r, 2000));
        } else {
            throw err;
        }
        }
    }
}

// --- Helper: Robust JSON parsing ---
function safeParseJSON(text) {
    if (!text || typeof text !== "string") return null;
    try {
        return JSON.parse(text);
    } catch (err) {
        const m = text.match(/({[\s\S]*}|\[[\s\S]*\])/);
        if (m) {
        try {
            return JSON.parse(m[0]);
        } catch (err2) {
            console.warn("safeParseJSON: failed to parse extracted JSON:", err2.message);
        }
        }
        console.warn("safeParseJSON: input was not valid JSON. Returning null. Sample:", text.slice(0, 200));
        return null;
    }
}

module.exports = { generateWithRetry, safeParseJSON, genAI, mapsClient, MODEL_NAME };
// const YAML = require('yamljs');
// const path = require('path');
const authRoutes = require('./routes/authRoutes.js');
const categoriesRoutes = require('./routes/categoriesRoutes.js');
const placeRoutes = require('./routes/placeRoutes.js');
const businessRoutes = require('./routes/businessRoutes.js');
const reviewRoutes = require('./routes/reviewRoutes.js');
const postRoutes = require('./routes/postRoutes.js');
const imageRoutes = require('./routes/imageRoutes.js')
const fileRoutes = require('./routes/fileRoutes.js')
const notificationRoutes = require('./routes/notificationRoutes.js');
const searchRoutes = require('./routes/searchRoutes.js')
const userRoutes = require('./routes/userRoutes.js');
const showcaseRoutes = require('./routes/showcaseRoutes.js');
const messageRoutes = require('./routes/messageRoutes.js')

const app = express();
const server = http.createServer(app);
initializeSocket(server);


// Connect to MongoDB (runs once per Serverless Function invocation)
mongoConnection().catch((err) => {
    console.error('MongoDB connection error:', err);
});

require('./utils/agenda.js');

// Middleware
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Loosen CSP only for Swagger UI (development helper).
// This allows the bundled inline scripts/styles that Swagger UI uses to run locally.
// Keep this scoped to "/api-docs" to avoid weakening global security for other routes.
app.use((req, res, next) => {
    if (req.path && req.path.startsWith('/api-docs')) {
        res.setHeader(
            'Content-Security-Policy',
            "default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: https:; connect-src *;"
        );
    }
    next();
});

// Swagger API spec endpoint (JSON)
app.get('/api-docs/swagger.json', (req, res) => {
    res.json(swaggerSpec);
});

// Swagger UI: point to JSON spec explicitly. Pass null so the UI will
// fetch the JSON from the provided url in swaggerOptions.
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(null, {
    swaggerOptions: {
        url: '/api-docs/swagger.json'
    }
}));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/places', placeRoutes);
app.use('/api/business', businessRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/post', postRoutes);
app.use('/api/image', imageRoutes)
app.use('/api/file', fileRoutes)
app.use('/api/notifications', notificationRoutes);
app.use('/api/user', userRoutes);
app.use('/api/showcase', showcaseRoutes);
app.use('/api/messages', messageRoutes)
app.use('/api', searchRoutes)

// Root Route
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Gemfinds API Endpoints Documentation!' });
});

// Start server only for local development (not Vercel)
mongoConnection()
    .then(() => {
        const port = process.env.PORT || 8000; // Use Render's PORT or fallback for local
        app.listen(port, '0.0.0.0', () => {
            console.log(`Server running on PORT ${port} ✔ 👀`);
        });
})
    .catch((err) => {
        console.error('MongoDB connection error:', err);
        process.exit(1); // Exit if DB connection fails
});

// Export for Vercel Serverless Functions
module.exports = app;

// const dotenv = require('dotenv');
// dotenv.config({ path: './.env' });

// const express = require('express');
// const helmet = require('helmet');
// const cors = require('cors');
// const cookieParser = require('cookie-parser');
// const { mongoConnection } = require('./configs/mongoConnect');
// const swaggerUI = require('swagger-ui-express');
// const swaggerSpec = require('./docs/swagger.config.js');

// const authRoutes = require('./routes/authRoutes.js');
// const categoriesRoutes = require('./routes/categoriesRoutes.js');
// // const { Preference } = require('./models/preferenceModel.js'); // Load models
// const eventRoutes = require('./routes/eventRoutes.js');
// const placeRoutes = require('./routes/placeRoutes.js');
// const businessRoutes = require('./routes/businessRoutes.js')
// const reviewRoutes = require('./routes/reviewRoutes.js');
// const postRoutes = require('./routes/postRoutes.js');

// const app = express();

// // In your setup function:
// const CSS_URL = "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.1.0/swagger-ui.min.css";
// app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerSpec, { customCssUrl: CSS_URL }));


// app.use(cors());
// app.use(helmet());
// app.use(express.json());
// app.use(cookieParser());
// app.use(express.urlencoded({ extended: true }));

// app.use("/api/auth", authRoutes);
// app.use("/api/categories", categoriesRoutes);
// app.use('/api/places', placeRoutes);
// app.use('/api/events', eventRoutes);
// app.use('/api/business', businessRoutes);
// app.use('/api/review', reviewRoutes);
// app.use('/api/post', postRoutes);

// app.get('/', (req, res) => {
//     res.json({ message: "Hello from the server!" });
// });


// module.exports = app;

// // const port = process.env.PORT;

// // const runApp = (port) => {
// //     mongoConnection().then(() => {
// //         app.listen(port, () => {
// //             console.log("Server running✔ 👀");
// //         });
// //     }).catch((err) => {
// //         console.log(err);
// //     });
// // };

// // runApp(port);
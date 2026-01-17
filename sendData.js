const mongoose = require('mongoose');
const { Preference } = require('./models/preferenceModel.js');
const { Event } = require('./models/eventModel.js');
require('dotenv').config({ path: './.env' });

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.LOCAL_MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('MongoDB connected for seeding');

        const availablePreferences = [
            "Street Food Spots", "Fine Dining", "Chill Hangout Spots",
            "Date & Romantic Spots", "Drinks & Nightlife", "Work & Study Spots",
            "Fashion & Thrift Spots", "Photo-Worthy Spots", "Healthy Food Spots",
            "Relaxation Spots", "Outdoor/Nature Escapes", "Tech & Gadgets Hubs",
            "Art Creative Spaces", "Book & Study Corners", "Buka Spots"
        ];
        for (const name of availablePreferences) {
            const exists = await Preference.findOne({ name });
            if (!exists) {
                await Preference.create({ name });
                console.log(`Seeded preference: ${name}`);
            }
        }
        console.log('Preferences seeded');

        const preferences = await Preference.find();
        const sampleEvents = [
            { title: "Street Food Festival", description: "Taste local street food", date: new Date('2025-07-20'), location: "City Center", preferenceId: preferences.find(p => p.name === "Street Food Spots")._id },
            { title: "Gourmet Dinner Night", description: "Fine dining experience", date: new Date('2025-07-25'), location: "Downtown Hotel", preferenceId: preferences.find(p => p.name === "Fine Dining")._id }
        ];
        for (const event of sampleEvents) {
            const exists = await Event.findOne({ title: event.title });
            if (!exists) {
                await Event.create(event);
                console.log(`Seeded event: ${event.title}`);
            }
        }
        console.log('Events seeded');

        await mongoose.disconnect();
        console.log('MongoDB disconnected');
    } catch (err) {
        console.error('Seeding error:', err);
        await mongoose.disconnect();
    }
}

seedDatabase();
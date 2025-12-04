// ===== seed.js =====
const { MongoClient } = require('mongodb');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function seed() {
    const uri = process.env.MONGO_URI;
    const client = new MongoClient(uri);

    try {
        await client.connect();
        console.log("Connected to DB...");
        
        // Use the DB name from env or default to 'webstore'
        const db = client.db(process.env.DB_NAME || 'webstore');
        
        // Handbook requires collection name 'lesson'
        const collection = db.collection('lesson');

        // 1. Clear old data
        await collection.deleteMany({});
        console.log("Cleared old lessons...");

        // 2. Insert Handbook Data
        const lessons = [
            { subject: "Math", location: "London", price: 100, spaces: 5, icon: "fas fa-calculator" },
            { subject: "English", location: "Oxford", price: 100, spaces: 5, icon: "fas fa-book" },
            { subject: "Music", location: "Bristol", price: 90, spaces: 5, icon: "fas fa-music" },
            { subject: "History", location: "York", price: 80, spaces: 5, icon: "fas fa-landmark" },
            { subject: "Chemistry", location: "London", price: 120, spaces: 5, icon: "fas fa-flask" }
        ];

        await collection.insertMany(lessons);
        console.log("✅ Database seeded successfully with 5 lessons!");

    } catch (err) {
        console.error("❌ Error seeding database:", err);
    } finally {
        await client.close();
    }
}

seed();
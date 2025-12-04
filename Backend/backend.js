const express = require('express');
const cors = require('cors');
const { connectToDatabase } = require('./database');
const { ObjectId } = require('mongodb');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 3000;

let lessonsCollection;
let ordersCollection;

// Middleware
app.use(cors());
app.use(express.json());

// Logger Middleware [cite: 421]
app.use((req, res, next) => {
    console.log(`LOG: ${req.method} ${req.url}`);
    next();
});

// Static File Middleware (for images) [cite: 423]
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use((req, res, next) => {
    // If image not found, return error message
    if (req.url.startsWith('/images')) {
        res.status(404).json({ error: "Image file not found" });
    } else {
        next();
    }
});


// ==========================================
// 1. GET ROUTE: Fetch All Lessons [cite: 426]
// ==========================================
app.get('/lessons', async (req, res) => {
    try {
        // Must return a JSON Array directly
        const lessons = await lessonsCollection.find().toArray();
        res.status(200).json(lessons);
    } catch (error) {
        console.error("Error fetching lessons:", error);
        res.status(500).json({ error: "Failed to fetch lessons" });
    }
});


// ==========================================
// 2. POST ROUTE: Save New Order [cite: 431]
// ==========================================
app.post('/orders', async (req, res) => {
    try {
        const newOrder = req.body;
        
        // Basic Validation
        if (!newOrder.name || !newOrder.phone || !newOrder.lessonIDs) {
            return res.status(400).json({ error: "Missing required fields (name, phone, lessonIDs)" });
        }

        const result = await ordersCollection.insertOne(newOrder);
        
        res.status(201).json({ 
            message: "Order successfully saved", 
            orderId: result.insertedId 
        });
    } catch (error) {
        console.error("Error creating order:", error);
        res.status(500).json({ error: "Failed to create order" });
    }
});


// ==========================================
// 3. PUT ROUTE: Update Lesson Spaces [cite: 432]
// ==========================================
app.put('/lessons/:id', async (req, res) => {
    try {
        const lessonId = req.params.id;
        const updatedData = req.body; // Expecting { spaces: newSpaceValue }

        if (!ObjectId.isValid(lessonId)) {
            return res.status(400).json({ error: "Invalid ID format" });
        }

        // Updates specific fields provided in body (usually 'spaces')
        const result = await lessonsCollection.updateOne(
            { _id: new ObjectId(lessonId) },
            { $set: updatedData }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({ error: "Lesson not found" });
        }

        res.status(200).json({ message: "Lesson updated successfully" });
    } catch (error) {
        console.error("Error updating lesson:", error);
        res.status(500).json({ error: "Failed to update lesson" });
    }
});


// ==========================================
// 4. SEARCH ROUTE (Challenge) 
// ==========================================
app.get('/search', async (req, res) => {
    try {
        const query = req.query.q; // Access via /search?q=math

        if (!query) {
            return res.status(400).json({ error: "Query parameter 'q' is required" });
        }

        // Perform text search (requires text index) or regex search
        const results = await lessonsCollection.find({
            $or: [
                { subject: { $regex: query, $options: 'i' } },
                { location: { $regex: query, $options: 'i' } }
            ]
        }).toArray();

        res.status(200).json(results);
    } catch (error) {
        console.error("Error searching lessons:", error);
        res.status(500).json({ error: "Search failed" });
    }
});


// ==========================================
// START SERVER
// ==========================================
async function start() {
    try {
        const db = await connectToDatabase();
        
        // Handbook requires singular collection names [cite: 411, 412]
        lessonsCollection = db.collection('lesson');
        ordersCollection = db.collection('order');

        console.log("✅ Collections ready: 'lesson' and 'order'");

        app.listen(port, () => {
            console.log(`🚀 Server running on port ${port}`);
        });
    } catch (err) {
        console.error("❌ Failed to start server:", err);
    }
}

start();
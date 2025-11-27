// ===== backend.js =====
const express = require('express');
const cors = require('cors');
const { connectToDatabase } = require('./database');
const { ObjectId } = require('mongodb');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const port = process.env.PORT || 3000;

// Collections will be assigned after DB connects
let lessonsCollection;
let ordersCollection;

app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`REQ ${req.method} ${req.url}`);
  next();
});

// ===== ROUTES =====

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Server is running' });
});

// ===== GET all lessons =====
app.get('/lessons', async (req, res) => {
  try {
    const lessons = await lessonsCollection.find().toArray();
    res.status(200).json({ success: true, lessons });
  } catch (error) {
    console.error("Error fetching lessons:", error);
    res.status(500).json({ success: false, error: "Failed to fetch lessons" });
  }
});

// ===== GET lesson by ID =====
app.get('/lessons/:id', async (req, res) => {
  try {
    const lesson = await lessonsCollection.findOne({ _id: new ObjectId(req.params.id) });
    if (!lesson) {
      return res.status(404).json({ success: false, error: "Lesson not found" });
    }
    res.status(200).json({ success: true, lesson });
  } catch (error) {
    console.error("Error fetching lesson:", error);
    res.status(500).json({ success: false, error: "Failed to fetch lesson" });
  }
});

// ===== POST create a new lesson =====
app.post('/lessons', async (req, res) => {
  try {
    if (!req.body.name) {
      return res.status(400).json({ success: false, error: "Lesson name is required" });
    }
    const result = await lessonsCollection.insertOne(req.body);
    res.status(201).json({ success: true, insertedId: result.insertedId });
  } catch (error) {
    console.error("Error creating lesson:", error);
    res.status(500).json({ success: false, error: "Failed to create lesson" });
  }
});

// ===== POST create an order =====
app.post('/orders', async (req, res) => {
  try {
    if (!req.body.lessonId || !req.body.user) {
      return res.status(400).json({ success: false, error: "lessonId and user are required" });
    }
    const result = await ordersCollection.insertOne(req.body);
    res.status(201).json({ success: true, insertedId: result.insertedId });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ success: false, error: "Failed to create order" });
  }
});

// ===== PUT update lesson by ID =====
app.put('/lessons/:id', async (req, res) => {
  try {
    const result = await lessonsCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ success: false, error: "Lesson not found" });
    }

    res.status(200).json({ success: true, modifiedCount: result.modifiedCount });
  } catch (error) {
    console.error("Error updating lesson:", error);
    res.status(500).json({ success: false, error: "Failed to update lesson" });
  }
});

// ===== START SERVER AFTER DB CONNECTS =====
async function start() {
  try {
    const db = await connectToDatabase();

    // Assign collections
    lessonsCollection = db.collection('lessons');
    ordersCollection = db.collection('orders');

    console.log("Collections ready");

    app.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
    });

  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

start();

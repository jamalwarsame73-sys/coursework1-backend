// ===== server.js =====
require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const connectToDatabase = require("./database");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

let db;

// Connect to DB once when server starts
connectToDatabase().then(database => {
  db = database;
});

// ====================== API ROUTES ======================

// Get all lessons
app.get("/api/lessons", async (req, res) => {
  try {
    const lessons = await db.collection("lessons").find().toArray();
    res.json(lessons);
  } catch (err) {
    res.status(500).json({ message: "Error fetching lessons" });
  }
});

// Checkout
app.post("/api/checkout", async (req, res) => {
  const { name, phone, cart } = req.body;

  if (!name || !phone || !cart || !Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ message: "Invalid order details" });
  }

  const order = {
    name,
    phone,
    cart,
    total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    createdAt: new Date()
  };

  try {
    await db.collection("orders").insertOne(order);
    res.json({ success: true, message: "Order saved!", order });
  } catch (err) {
    res.status(500).json({ message: "Error saving order" });
  }
});

// ====================== START SERVER ======================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));

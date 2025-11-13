// ===== server.js =====
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public")); // serve your Vue front-end

// === Mock Data: lessons available ===
let lessons = [
  { id: 1, subject: "Mathematics", location: "London", price: 50, spaces: 5 },
  { id: 2, subject: "English", location: "Manchester", price: 40, spaces: 5 },
  { id: 3, subject: "Biology", location: "Bristol", price: 45, spaces: 5 },
  { id: 4, subject: "Chemistry", location: "Oxford", price: 55, spaces: 5 },
  { id: 5, subject: "Physics", location: "Cambridge", price: 60, spaces: 5 },
  { id: 6, subject: "History", location: "Liverpool", price: 35, spaces: 5 },
  { id: 7, subject: "Art", location: "Brighton", price: 30, spaces: 5 },
  { id: 8, subject: "Computer Science", location: "Leeds", price: 70, spaces: 5 },
  { id: 9, subject: "Geography", location: "Sheffield", price: 38, spaces: 5 },
  { id: 10, subject: "Music", location: "Birmingham", price: 42, spaces: 5 },
];

// === API ROUTES ===

// Get all lessons
app.get("/api/lessons", (req, res) => {
  res.json(lessons);
});

// Checkout endpoint
app.post("/api/checkout", (req, res) => {
  const { name, phone, cart } = req.body;

  // basic validation
  if (!name || !phone || !cart || !Array.isArray(cart) || cart.length === 0) {
    return res.status(400).json({ message: "Invalid order details" });
  }

  // Update spaces based on purchased lessons
  cart.forEach(item => {
    const lesson = lessons.find(l => l.subject === item.subject);
    if (lesson && lesson.spaces >= item.quantity) {
      lesson.spaces -= item.quantity;
    }
  });

  // In a real app, you’d store this in a DB
  const order = {
    id: Date.now(),
    name,
    phone,
    cart,
    total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
  };

  console.log("✅ New order received:", order);
  res.json({ success: true, message: `Order placed for ${name}!`, order });
});

// === Start Server ===
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));

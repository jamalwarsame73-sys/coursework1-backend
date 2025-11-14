// ===== database.js =====
const { MongoClient, ServerApiVersion } = require("mongodb");

const uri = process.env.MONGO_URI

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

let db;

// Connect to MongoDB and return the database object
async function connectToDatabase() {
  try {
    if (!db) {
      await client.connect();
      console.log("✅ Connected to MongoDB");
      db = client.db("fullstack");  // ← Your DB name
    }
    return db;
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  }
}

module.exports = connectToDatabase;

// ===== database.js =====
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const { MongoClient, ServerApiVersion } = require("mongodb");
const uri = process.env.MONGO_URI;
const dbName = process.env.DB_NAME || "fullstack";
if (!uri) {
  console.error("❌ ERROR: MONGO_URI not found in environment variables");
  console.error("Checked .env path:", path.join(__dirname, ".env"));
  process.exit(1);
}
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

let db = null;

async function connectToDatabase() {
  try {
    if (db) return db;

    await client.connect();
    console.log("✅ Connected to MongoDB");

    db = client.db(dbName); // read DB name from env or fallback
    return db;

  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
}

function getDb() {
  if (!db) {
    throw new Error("Database not initialised. Call connectToDatabase() first.");
  }
  return db;
}

module.exports = { connectToDatabase, getDb };

// ===== database.js =====
const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '.env') });

const { MongoClient, ServerApiVersion } = require("mongodb");
const uri = process.env.MONGO_URI;
const dbName = process.env.DB_NAME || "webstore"; // Default to webstore

if (!uri) {
  console.error("❌ ERROR: MONGO_URI not found in .env");
  process.exit(1);
}

const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

let db = null;

async function connectToDatabase() {
  if (db) return db;
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB Atlas");
    db = client.db(dbName);
    return db;
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error);
    process.exit(1);
  }
}

function getDb() {
  if (!db) throw new Error("Database not initialised.");
  return db;
}

module.exports = { connectToDatabase, getDb };
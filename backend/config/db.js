const dns = require("dns");
const mongoose = require("mongoose");

async function connectDB() {
  try {
    if (process.env.MONGO_URI && process.env.MONGO_URI.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      dbName: "pricepulse",
    });
    console.log(`MongoDB connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
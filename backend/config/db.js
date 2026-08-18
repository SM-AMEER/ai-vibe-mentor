import mongoose from "mongoose";
import dns from "node:dns";

export let dbMode = "mongodb";

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("[db] MONGODB_URI is not configured.");
    process.exit(1);
  }

  // Force Node.js to use public DNS servers.
  // This fixes the querySrv ECONNREFUSED issue on this system.
  dns.setServers(["8.8.8.8", "1.1.1.1"]);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log("[db] Connected to MongoDB Atlas");
    dbMode = "mongodb";
  } catch (err) {
    console.error("[db] MongoDB Atlas connection failed.");
    console.error(`[db] ${err.message}`);
    process.exit(1);
  }
}
import mongoose from "mongoose";
import dns from "node:dns";

import { ENV } from "./env.js";

// Use Google's public DNS to resolve MongoDB Atlas SRV records
// (fixes ECONNREFUSED on networks where the router DNS can't resolve SRV queries)
dns.setServers(["8.8.8.8", "8.8.4.4"]);

export const connectDB = async () => {
  try {
    if (!ENV.DB_URL) {
      throw new Error("DB_URL is not defined in environment variables");
    }
    const conn = await mongoose.connect(ENV.DB_URL);
    console.log("✅ Connected to MongoDB:", conn.connection.host);
  } catch (error) {
    console.error("❌ Error connecting to MongoDB", error);
    process.exit(1); // 0 means success, 1 means failure
  }
};

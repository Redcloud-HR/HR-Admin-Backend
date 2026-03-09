const mongoose = require("mongoose");
const createSuperAdmin = require("../../src/seeder/superadminseeder"); // adjust path if needed

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error("❌ MONGODB_URI not found in environment variables");
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log("✅ MongoDB connected");

    // 🔥 Call Super Admin Seeder
    await createSuperAdmin();

  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;

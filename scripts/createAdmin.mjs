import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD;

async function createAdmin() {
  try {
    if (!email || !password || password.length < 8) {
      throw new Error(
        "Provide an admin email and password of at least 8 characters."
      );
    }

    await mongoose.connect(process.env.MONGODB_URI, {
  dbName: process.env.MONGODB_DB || "mini-shopsphere",
});

    const User = mongoose.model(
      "User",
      new mongoose.Schema(
        {
          name: String,
          email: String,
          password: String,
          role: String,
        },
        { timestamps: true }
      )
    );

    const existing = await User.findOne({ email });

    if (existing) {
      throw new Error("User already exists.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: "ShopSphere Admin",
      email,
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin created successfully.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
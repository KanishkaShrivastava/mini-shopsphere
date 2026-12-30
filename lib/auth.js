import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import User from "@/src/models/User";


// Get JWT secret
function getSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
  }

  return process.env.JWT_SECRET;
}

// Generate JWT
export function generateToken(userId) {
    return jwt.sign(
    { sub: userId.toString() },
    getSecret(),
    {
      expiresIn: "1h",
      algorithm: "HS256",
    }
  );
}

// Verify user session
async function getAuthenticatedUser(cookieName, role) {
  const cookieStore = await cookies();

  const token = cookieStore.get(cookieName)?.value;

  if (!token) return null;

  let payload;

  try {
    payload = jwt.verify(token, getSecret(), {
      algorithms: ["HS256"],
    });
  } catch {
    return null;
  }

  if (
    typeof payload !== "object" ||
    !mongoose.isValidObjectId(payload.sub)
  ) {
    return null;
  }

  await connectDB();

  const user = await User.findOne({
    _id: payload.sub,
    role,
  }).select("name email role");

  return user;
}

// Admin authentication
export async function getAdmin() {
  return getAuthenticatedUser("admin_token", "admin");
}

// Customer authentication
export async function getCustomer() {
  return getAuthenticatedUser(
    "customer_token",
    "customer"
  );
}
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { withDB } from "@/lib/withDB";
import Product from "@/src/models/Product";
import { getCache, setCache } from "@/lib/cache";

// Fetch product from MongoDB
const fetchProduct = withDB(async (request, { params }) => {
  const { id } = await params;

  const cacheKey = `product:${id}`;

  const product = await Product.findById(id).lean();

  if (!product) {
    return NextResponse.json(
      { success: false, message: "Product not found" },
      { status: 404 }
    );
  }

  const response = {
    success: true,
    product,
  };

  // Cache for 10 minutes
  await setCache(cacheKey, response, 600);

  console.log("Single product fetched from MongoDB");

  return NextResponse.json(response);
});

// GET single product
export async function GET(request, context) {
  try {
    const { id } = await context.params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const cacheKey = `product:${id}`;

    // Check Redis first
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      console.log("Single product fetched from Redis");

      return NextResponse.json(cachedData);
    }

    // Connect to MongoDB only on cache miss
    return await fetchProduct(request, context);

  } catch (error) {
    console.error("Product GET error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
}
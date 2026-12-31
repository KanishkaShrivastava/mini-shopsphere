import { NextResponse } from "next/server";
import { withDB } from "@/lib/withDB";
import Product from "@/src/models/Product";
import { getCache, setCache } from "@/lib/cache";

// Fetch categories from MongoDB
const fetchCategories = withDB(async () => {
  const cacheKey = "categories:all";

  const categories = await Product.distinct("category");

  const validCategories = categories
    .filter((category) => category && category.trim())
    .sort((a, b) => a.localeCompare(b));

  const response = {
    success: true,
    categories: validCategories,
  };

  // Cache for 30 minutes
  await setCache(cacheKey, response, 1800);

  console.log("Categories fetched from MongoDB");

  return NextResponse.json(response);
});

// GET all categories
export async function GET(request, context) {
  try {
    const cacheKey = "categories:all";

    // Check Redis first
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      console.log("Categories fetched from Redis");

      return NextResponse.json(cachedData);
    }

    // Connect to MongoDB only on cache miss
    return await fetchCategories(request, context);

  } catch (error) {
    console.error("Category GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}
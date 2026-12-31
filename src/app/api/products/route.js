import { NextResponse } from "next/server";
import { withDB } from "@/lib/withDB";
import Product from "@/src/models/Product";
import { getAdmin } from "@/lib/auth";
import {
  getCache,
  setCache,
  deleteCache,
} from "@/lib/cache";

// GET ALL PRODUCTS
export async function GET(request, context) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(
      1,
      parseInt(searchParams.get("page"), 10) || 1
    );

    const limit = 10;
    const search = searchParams.get("search") || "";
    const cacheKey = `products:page:${page}:search:${search}`;

    // Return cached data without connecting to MongoDB
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      console.log("Products fetched from Redis");
      return NextResponse.json(cachedData);
    }

    // Connect to MongoDB only on a cache miss
    return await fetchProducts(request, context);
  } catch (error) {
    console.error("Get products error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

// withDB() runs this handler after connecting to MongoDB
const fetchProducts = withDB(async (request) => {
  const { searchParams } = new URL(request.url);

  const page = Math.max(
    1,
    parseInt(searchParams.get("page"), 10) || 1
  );

  const limit = 10;
  const search = searchParams.get("search") || "";
  const cacheKey = `products:page:${page}:search:${search}`;

  const escapedSearch = search.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const filter = search
    ? {
        name: {
          $regex: escapedSearch,
          $options: "i",
        },
      }
    : {};

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter),
  ]);

  const response = {
    success: true,
    products,
    total,
    page,
    pages: Math.ceil(total / limit),
  };

  await setCache(cacheKey, response, 600);
  console.log("Products fetched from MongoDB");

  return NextResponse.json(response);
});

// CREATE PRODUCT
export const POST = withDB(async (request) => {
  try {
    const admin = await getAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const product = await Product.create({
      name: body.name,
      price: body.price,
      category: body.category,
      description: body.description,
      image: body.image,
      stock: body.stock,
    });

    // Invalidate product listing and category caches
    await deleteCache("products:*");
    await deleteCache("categories:*");

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create product error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create product" },
      {
        status: error.name === "ValidationError" ? 400 : 500,
      }
    );
  }
});
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function pickProductFields(body) {
  const data = {};

  if (typeof body.name === "string") data.name = body.name.trim();
  if (typeof body.price === "number" && Number.isFinite(body.price)) {
    data.price = body.price;
  }
  if (typeof body.category === "string") data.category = body.category.trim();
  if (typeof body.description === "string") {
    data.description = body.description.trim();
  }
  if (typeof body.image === "string") data.image = body.image.trim();
  if (typeof body.stock === "number" && Number.isFinite(body.stock)) {
    data.stock = Math.floor(body.stock);
  }

  return data;
}

// GET all products (with optional search/category/sort/pagination query params)
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const sort = searchParams.get("sort") || "";

    const filter = {};
    if (search) {
      filter.name = {
        $regex: escapeRegex(search),
        $options: "i",
      };
    }
    if (category) {
      filter.category = {
        $regex: `^${escapeRegex(category)}$`,
        $options: "i",
      };
    }

    let sortOption = { createdAt: -1, _id: -1 };
    if (sort === "asc") sortOption = { price: 1, _id: 1 };
    if (sort === "desc") sortOption = { price: -1, _id: -1 };

    let query = Product.find(filter).sort(sortOption);

    const limitParam = Number.parseInt(searchParams.get("limit") || "", 10);
    if (Number.isFinite(limitParam) && limitParam > 0) {
      const limit = Math.min(limitParam, 100);
      const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
      const page = Math.max(1, Number.isNaN(parsedPage) ? 1 : parsedPage);
      query = query.skip((page - 1) * limit).limit(limit);
    }

    const products = await query.lean();

    return NextResponse.json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("MongoDB GET Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}

// CREATE product
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid JSON request body",
      },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      {
        success: false,
        message: "Request body must be a JSON object",
      },
      { status: 400 }
    );
  }

  const payload = pickProductFields(body);

  if (!payload.name || typeof payload.price !== "number") {
    return NextResponse.json(
      {
        success: false,
        message: "Valid product name and numeric price are required",
      },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const product = await Product.create(payload);

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("MongoDB API Error:", error);

    const isValidationError =
      error instanceof Error && error.name === "ValidationError";

    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: isValidationError ? 400 : 500 }
    );
  }
}

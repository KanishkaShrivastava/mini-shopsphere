import { NextResponse, type NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";

// GET all products (with optional search/category/sort query params)
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const sort = searchParams.get("sort") || "";

    const filter: Record<string, unknown> = {};
    if (search) {
      filter.name = {
        $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }
    if (category) {
      filter.category = {
        $regex: `^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      };
    }

    let sortOption: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
    if (sort === "asc") sortOption = { price: 1 };
    if (sort === "desc") sortOption = { price: -1 };

    const products = await Product.find(filter).sort(sortOption).lean();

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
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    if (!body?.name || typeof body.price !== "number" || Number.isNaN(body.price)) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid product name and numeric price are required",
        },
        { status: 400 }
      );
    }

    const product = await Product.create(body);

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

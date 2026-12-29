import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import { getAdmin } from "@/lib/auth";

// GET ALL PRODUCTS
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const page = Math.max(
      1,
      parseInt(searchParams.get("page")) || 1
    );

    const limit = 10;

    const search = searchParams.get("search") || "";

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

    return NextResponse.json({
      success: true,
      products,
      total,
      page,
      pages: Math.ceil(total / limit),
    });

  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}

// CREATE PRODUCT
export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();

    const product = await Product.create({
      name: body.name,
      price: body.price,
      category: body.category,
      description: body.description,
      image: body.image,
      stock: body.stock,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );

  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      {
        status: error.name === "ValidationError" ? 400 : 500,
      }
    );
  }
}
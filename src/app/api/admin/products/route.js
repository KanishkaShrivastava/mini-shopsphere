import { NextResponse } from "next/server";
import { withDB } from "@/lib/withDB";
import Product from "@/src/models/Product";
import { getAdmin } from "@/lib/auth";

// Retrieve all products for the admin
export const GET = withDB(async (request) => {
  try {
    const admin = await getAdmin();

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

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
    console.error("Admin products error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve products",
      },
      { status: 500 }
    );
  }
});
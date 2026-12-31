import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { withDB } from "@/lib/withDB";
import { pickProductFields } from "@/lib/productQuery";
import { getAdmin } from "@/lib/auth";
import { deleteCache } from "@/lib/cache";
import Product from "@/src/models/Product";

// INVALIDATE PRODUCT AND CATEGORY CACHES
async function invalidateProductCache(id) {
  await deleteCache(`product:${id.toLowerCase()}`);
  await deleteCache("products:*");
  await deleteCache("categories:*");

  revalidateTag("products", "max");

  console.log("Product and category caches invalidated");
}

// GET SINGLE PRODUCT
export const GET = withDB(async (request, { params }) => {
  try {
    const admin = await getAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const product = await Product.findById(id).lean();

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product,
    });

  } catch (error) {
    console.error("Product GET error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
});

// UPDATE PRODUCT
export const PATCH = withDB(async (request, { params }) => {
  try {
    const admin = await getAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON" },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request body" },
        { status: 400 }
      );
    }

    const updates = pickProductFields(body);

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided" },
        { status: 400 }
      );
    }

    const product = await Product.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    await invalidateProductCache(id);

    return NextResponse.json({
      success: true,
      message: "Product updated successfully",
      product,
    });

  } catch (error) {
    console.error("Product PATCH error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      {
        status: error.name === "ValidationError" ? 400 : 500,
      }
    );
  }
});

// SUPPORT PUT
export const PUT = PATCH;

// DELETE PRODUCT
export const DELETE = withDB(async (request, { params }) => {
  try {
    const admin = await getAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const product = await Product.findByIdAndDelete(id).lean();

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    await invalidateProductCache(id);

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });

  } catch (error) {
    console.error("Product DELETE error:", error);

    return NextResponse.json(
      { success: false, message: error.message },
      { status: 500 }
    );
  }
});
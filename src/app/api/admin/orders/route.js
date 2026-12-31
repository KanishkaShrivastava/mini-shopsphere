import { NextResponse } from "next/server";
import { withDB } from "@/lib/withDB";
import Order from "@/src/models/Order";
import { getAdmin } from "@/lib/auth";

// RETRIEVE ALL ORDERS FOR ADMIN
export const GET = withDB(async () => {
  try {
    const admin = await getAdmin();

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      orders,
    });

  } catch (error) {
    console.error("Admin orders error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
});
import { NextResponse } from "next/server";
import { getAdmin, getCustomer } from "@/lib/auth";

export async function GET() {
  try {
    // Check if the logged-in user is an admin
    const admin = await getAdmin();

    if (admin) {
      return NextResponse.json({
        success: true,
        user: {
          id: admin._id.toString(),
          name: admin.name,
          email: admin.email,
          role: "admin",
        },
      });
    }

    // Check if the logged-in user is a customer
    const customer = await getCustomer();

    if (customer) {
      return NextResponse.json({
        success: true,
        user: {
          id: customer._id.toString(),
          name: customer.name,
          email: customer.email,
          role: "customer",
        },
      });
    }

    // No authenticated user
    return NextResponse.json(
      {
        success: false,
        user: null,
        message: "Not authenticated",
      },
      { status: 401 }
    );
  } catch (error) {
    console.error("Get current user error:", error);

    return NextResponse.json(
      {
        success: false,
        user: null,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}
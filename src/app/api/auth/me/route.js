import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/auth";

export async function GET() {
  try {
    const customer = await getCustomer();

    if (!customer) {
      return NextResponse.json(
        {
          success: false,
          message: "Not authenticated",
          user: null,
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: customer._id.toString(),
        name: customer.name,
        email: customer.email,
        role: customer.role,
      },
    });
  } catch (error) {
    console.error("Session error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to retrieve session",
      },
      { status: 500 }
    );
  }
}
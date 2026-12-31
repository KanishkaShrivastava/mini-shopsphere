import connectDB from "@/lib/mongodb";
import { NextResponse } from "next/server";

export function withDB(handler) {
  return async function (request, context) {
    try {
      await connectDB();

      return await handler(request, context);
    } catch (error) {
      console.error("Database/API Error:", error);

      return NextResponse.json(
        {
          success: false,
          message: "Internal Server Error",
        },
        { status: 500 }
      );
    }
  };
}
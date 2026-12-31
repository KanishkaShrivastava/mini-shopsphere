import { NextResponse } from "next/server";
import { withDB } from "@/lib/withDB";
import Order from "@/src/models/Order";
import Product from "@/src/models/Product";
import { getCustomer } from "@/lib/auth";

// Place an order
export const POST = withDB(async (request) => {
  try {
    const customer = await getCustomer();

    if (!customer) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    const { items, shippingAddress } =
      await request.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Cart is empty" },
        { status: 400 }
      );
    }

    const fields = [
      "fullName",
      "phone",
      "addressLine",
      "city",
      "state",
      "postalCode",
    ];

    if (
      !shippingAddress ||
      fields.some(
        (field) =>
          typeof shippingAddress[field] !== "string" ||
          !shippingAddress[field].trim()
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Complete shipping details are required",
        },
        { status: 400 }
      );
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid quantity" },
          { status: 400 }
        );
      }

      const product = await Product.findById(item.product);

      if (!product) {
        return NextResponse.json(
          { success: false, message: "Product not found" },
          { status: 404 }
        );
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || "",
        price: product.price,
        quantity: item.quantity,
      });

      totalAmount += product.price * item.quantity;
    }

    const order = await Order.create({
      user: customer._id,
      items: orderItems,
      shippingAddress,
      totalAmount,
      paymentMethod: "COD",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Order placed successfully",
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Place order error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to place order" },
      { status: 500 }
    );
  }
});

// Get customer orders
export const GET = withDB(async () => {
  try {
    const customer = await getCustomer();

    if (!customer) {
      return NextResponse.json(
        { success: false, message: "Please login first" },
        { status: 401 }
      );
    }

    const orders = await Order.find({
      user: customer._id,
    }).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
});
"use client";

import Link from "next/link";
import { useCart } from "@/src/context/cartContext";

export default function CartPage() {
  const {
    cart,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    totalPrice,
    loaded,
  } = useCart();

  if (!loaded) {
    return <p className="p-8">Loading cart...</p>;
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <h1 className="mb-3 text-2xl font-bold">
          Your cart is empty.
        </h1>

        <Link
          href="/products"
          className="text-blue-600 hover:underline"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-4xl p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">
          Shopping Cart
        </h1>

        <button
          type="button"
          onClick={clearCart}
          className="cursor-pointer rounded border px-4 py-2"
        >
          Clear Cart
        </button>
      </div>

      {cart.map((item) => (
        <div
          key={item.id}
          className="mb-4 rounded-lg border bg-white p-5 shadow-sm"
        >
          <h2 className="text-xl font-semibold">
            <Link
              href={`/products/${item.id}`}
              className="hover:text-blue-600"
            >
              {item.name}
            </Link>
          </h2>

          <p className="mt-1 text-gray-700">
            Price: ₹{item.price.toLocaleString("en-IN")}
          </p>

          <div className="my-3 flex items-center gap-4">
            <button
              type="button"
              onClick={() => decreaseQuantity(item.id)}
              className="cursor-pointer rounded bg-gray-200 px-3 py-1"
            >
              -
            </button>

            <span>{item.quantity}</span>

            <button
              type="button"
              onClick={() => increaseQuantity(item.id)}
              className="cursor-pointer rounded bg-gray-200 px-3 py-1"
            >
              +
            </button>
          </div>

          <p className="font-medium">
            Subtotal: ₹
            {(item.price * item.quantity).toLocaleString("en-IN")}
          </p>

          <button
            type="button"
            onClick={() => removeFromCart(item.id)}
            className="mt-3 cursor-pointer rounded bg-red-600 px-4 py-2 text-white"
          >
            Remove
          </button>
        </div>
      ))}

      <div className="mt-6 border-t pt-6">
        <h2 className="mb-4 text-2xl font-bold">
          Total: ₹{totalPrice.toLocaleString("en-IN")}
        </h2>

        <div className="flex flex-wrap gap-4">
          <Link
            href="/products"
            className="rounded-lg border px-5 py-3 font-semibold"
          >
            Continue Shopping
          </Link>

          <Link
            href="/checkout"
            className="rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </section>
  );
}
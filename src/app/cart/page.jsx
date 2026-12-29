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
        <h1 className="mb-3 text-2xl font-bold">Your cart is empty.</h1>

        <Link href="/products" className="text-blue-600 hover:underline">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-4xl p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Shopping Cart</h1>
        <button
          type="button"
          onClick={clearCart}
          className="rounded border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 cursor-pointer"
        >
          Clear Cart
        </button>
      </div>

      {cart.map((item) => (
        <div
          key={item.id}
          className="mb-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-xl font-semibold">
            <Link href={`/products/${item.id}`} className="hover:text-blue-600">
              {item.name}
            </Link>
          </h2>

          <p className="mt-1 text-gray-700">
            Price: ₹{(item.price ?? 0).toLocaleString("en-IN")}
          </p>

          <div className="my-3 flex items-center gap-4">
            <button
              type="button"
              onClick={() => decreaseQuantity(item.id)}
              aria-label={`Decrease quantity of ${item.name}`}
              className="rounded bg-gray-200 px-3 py-1 font-semibold hover:bg-gray-400 cursor-pointer"
            >
              -
            </button>

            <span>{item.quantity}</span>

            <button
              type="button"
              onClick={() => increaseQuantity(item.id)}
              aria-label={`Increase quantity of ${item.name}`}
              className="rounded bg-gray-200 px-3 py-1 font-semibold hover:bg-gray-400 cursor-pointer"
            >
              +
            </button>
          </div>

          <p className="font-medium text-gray-800">
            Subtotal: ₹{((item.price ?? 0) * item.quantity).toLocaleString("en-IN")}
          </p>

          <button
            type="button"
            onClick={() => removeFromCart(item.id)}
            className="mt-3 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700 cursor-pointer"
          >
            Remove
          </button>
        </div>
      ))}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-6">
        <h2 className="text-2xl font-bold">
          Total: ₹{totalPrice.toLocaleString("en-IN")}
        </h2>

        <Link
          href="/products"
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Continue Shopping
        </Link>
      </div>
    </section>
  );
}

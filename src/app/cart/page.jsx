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
    return (
      <p className="p-8 text-gray-700 dark:text-gray-300">
        Loading cart...
      </p>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-4xl p-8">
        <h1 className="mb-3 text-2xl font-bold text-gray-900 dark:text-white">
          Your cart is empty.
        </h1>

        <Link
          href="/products"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-4xl p-8 text-gray-900 dark:text-gray-100">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">
          Shopping Cart
        </h1>

        <button
          type="button"
          onClick={clearCart}
          className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800"
        >
          Clear Cart
        </button>
      </div>

      {cart.map((item) => (
        <div
          key={item.id}
          className="mb-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-700 dark:bg-gray-900"
        >
          <h2 className="text-xl font-semibold">
            <Link
              href={`/products/${item.id}`}
              className="hover:text-blue-600 dark:hover:text-blue-400"
            >
              {item.name}
            </Link>
          </h2>

          <p className="mt-1 text-gray-700 dark:text-gray-300">
            Price: ₹{item.price.toLocaleString("en-IN")}
          </p>

          <div className="my-3 flex items-center gap-4">
            <button
              type="button"
              aria-label={`Decrease quantity of ${item.name}`}
              onClick={() => decreaseQuantity(item.id)}
              className="cursor-pointer rounded-lg bg-gray-200 px-3 py-1 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600"
            >
              -
            </button>

            <span>{item.quantity}</span>

            <button
              type="button"
              aria-label={`Increase quantity of ${item.name}`}
              onClick={() => increaseQuantity(item.id)}
              className="cursor-pointer rounded-lg bg-gray-200 px-3 py-1 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600"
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
            className="mt-3 cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700"
          >
            Remove
          </button>
        </div>
      ))}

      <div className="mt-6 border-t border-gray-200 pt-6 dark:border-gray-700">
        <h2 className="mb-4 text-2xl font-bold">
          Total: ₹{totalPrice.toLocaleString("en-IN")}
        </h2>

        <div className="flex flex-wrap gap-4">
          <Link
            href="/products"
            className="rounded-lg border border-gray-300 px-5 py-3 font-semibold transition-colors hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800"
          >
            Continue Shopping
          </Link>

          <Link
            href="/checkout"
            className="rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition-colors hover:bg-green-700"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </section>
  );
}
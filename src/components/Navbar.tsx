"use client";

import Link from "next/link";
import { useCart } from "@/src/context/cartContext";

export default function Navbar() {
  const { totalItems, loaded } = useCart();

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-xl font-bold text-blue-600">
          Mini ShopSphere
        </Link>

        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-gray-700">
          <Link href="/products" className="hover:text-blue-600">
            Products
          </Link>
          <Link href="/catalog" className="hover:text-blue-600">
            Catalog
          </Link>
          <Link href="/about" className="hover:text-blue-600">
            About
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-1.5 hover:bg-gray-200"
          >
            <span>Cart</span>
            <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
              {loaded ? totalItems : 0}
            </span>
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700"
          >
            Login
          </Link>
        </div>
      </nav>
    </header>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/src/context/cartContext";
import { useAuth } from "@/src/context/AuthContext";


import ThemeToggle from "@/src/components/ThemeToggle";

export default function Navbar() {
  const { totalItems, loaded } = useCart();
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    try {
      await logout();
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      alert("Logout failed. Please try again.");
    }
  }

  return (
    <header
      className="
        sticky top-0 z-20
        border-b border-gray-200 dark:border-slate-700
        bg-white/95 dark:bg-slate-900/95
        backdrop-blur transition-colors duration-300
      "
    >
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

        {/* Logo */}
        <Link
          href="/"
          className="text-xl font-bold text-blue-600 dark:text-blue-400"
        >
          Mini ShopSphere
        </Link>

        <div className="flex flex-wrap items-center gap-5 text-sm font-medium text-gray-700 dark:text-gray-200">

          <Link
            href="/products"
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Products
          </Link>

          <Link
            href="/catalog"
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Catalog
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            className="
              inline-flex items-center gap-1.5
              rounded-lg px-3 py-1.5
              bg-gray-100 hover:bg-gray-200
              dark:bg-slate-800 dark:hover:bg-slate-700
              transition-colors
            "
          >
            <span>Cart</span>

            <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
              {loaded ? totalItems : 0}
            </span>
          </Link>

          {/* Dark Mode Toggle */}
          <ThemeToggle />

          {/* Authentication */}
          <div className="flex items-center gap-4">
            {loading ? (
              <span>Loading...</span>
            ) : user ? (
              <>
                <span className="font-medium">
                  Hello, {user.name}
                </span>

                {user.role === "customer" && (
                  <Link
                    href="/orders"
                    className="font-medium hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    My Orders
                  </Link>
                )}

                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                  >
                    Admin Dashboard
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
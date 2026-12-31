"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { name: "Dashboard", href: "/admin" },
  { name: "Products", href: "/admin/products" },
  { name: "Orders", href: "/admin/orders" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        alert("Logout failed. Please try again.");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      alert("Something went wrong. Please try again.");
    }
  }

  return (
    <aside className="w-64 min-h-screen bg-gray-900 dark:bg-gray-950
                      text-white p-5 border-r border-gray-800">

      <h2 className="text-2xl font-bold mb-2">
        Mini ShopSphere
      </h2>

      <p className="text-gray-400 text-sm mb-8">
        Admin Panel
      </p>

      <nav className="space-y-2">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/admin" &&
              pathname.startsWith(link.href));

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-4 py-3 rounded-lg transition-colors ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-800 hover:text-white"
              }`}
            >
              {link.name}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="w-full mt-6 bg-red-600 text-white px-4 py-3
                   rounded-lg hover:bg-red-700 transition-colors"
      >
        Logout
      </button>

      <Link
        href="/"
        className="block mt-10 text-gray-400 hover:text-white
                   transition-colors"
      >
        ← Back to Store
      </Link>
    </aside>
  );
}
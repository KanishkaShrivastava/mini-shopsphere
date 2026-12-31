import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import StatCard from "@/src/components/admin/StatCard";
import Link from "next/link";

import { Suspense } from "react";
import { connection } from "next/server";

async function AdminContent() {
  await connection();

  // Connect to MongoDB before executing queries
  await connectDB();

  const [
    totalProducts,
    categories,
    lowStock,
    outOfStock,
  ] = await Promise.all([
    Product.countDocuments(),

    Product.distinct("category"),

    Product.countDocuments({
      stock: { $gt: 0, $lte: 5 },
    }),

    Product.countDocuments({
      stock: 0,
    }),
  ]);

  return (
    <div className="text-gray-900 dark:text-gray-100">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Admin Dashboard
          </h1>

          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Store overview and inventory statistics
          </p>
        </div>

        <Link
          href="/admin/products/add"
          className="rounded-lg bg-blue-600 px-5 py-3 text-white transition-colors hover:bg-blue-700"
        >
          + Add Product
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value={totalProducts}
          color="text-blue-600 dark:text-blue-400"
        />

        <StatCard
          title="Total Categories"
          value={categories.length}
          color="text-purple-600 dark:text-purple-400"
        />

        <StatCard
          title="Low Stock"
          value={lowStock}
          color="text-orange-600 dark:text-orange-400"
        />

        <StatCard
          title="Out of Stock"
          value={outOfStock}
          color="text-red-600 dark:text-red-400"
        />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense
      fallback={
        <p className="p-6 text-gray-600 dark:text-gray-300">
          Loading dashboard...
        </p>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import StatCard from "@/src/components/admin/StatCard";
import Link from "next/link";

import { Suspense } from "react";
import { connection} from "next/server";

async function AdminContent() {
  await connection();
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
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            Admin Dashboard
          </h1>

          <p className="text-gray-500 mt-1">
            Store overview and inventory statistics
          </p>
        </div>

        <Link
          href="/admin/products/add"
          className="bg-blue-600 text-white px-5 py-3 rounded-lg"
        >
          + Add Product
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Products"
          value={totalProducts}
          color="text-blue-600"
        />

        <StatCard
          title="Total Categories"
          value={categories.length}
          color="text-purple-600"
        />

        <StatCard
          title="Low Stock"
          value={lowStock}
          color="text-orange-600"
        />

        <StatCard
          title="Out of Stock"
          value={outOfStock}
          color="text-red-600"
        />
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return(
    <Suspense fallback={<p>Loading Product....</p>}>
      <AdminContent/>
    </Suspense>
  )
  
}
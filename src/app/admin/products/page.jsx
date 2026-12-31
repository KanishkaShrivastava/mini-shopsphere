import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import ProductTable from "@/src/components/admin/ProductTable";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

async function ProductsContent({ searchParams }) {
  await connection();

  const params = await searchParams;

  const page = Math.max(
    1,
    parseInt(params.page) || 1
  );

  const search = params.search || "";
  const limit = 10;

  const escapedSearch = search.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&"
  );

  const filter = search
    ? {
        name: {
          $regex: escapedSearch,
          $options: "i",
        },
      }
    : {};

  await connectDB();

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter),
  ]);

  const pages = Math.ceil(total / limit);

  const serializedProducts = JSON.parse(
    JSON.stringify(products)
  );

  function pageUrl(number) {
    const query = new URLSearchParams({
      page: String(number),
      search,
    });

    return `/admin/products?${query.toString()}`;
  }

  return (
    <div className="text-gray-900 dark:text-gray-100">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">
          Product Management
        </h1>

        <Link
          href="/admin/products/add"
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition-colors hover:bg-blue-700"
        >
          + Add Product
        </Link>
      </div>

      {/* Search Form */}
      <form
        action="/admin/products"
        method="GET"
        className="mb-5 flex flex-wrap gap-3"
      >
        <input
          name="search"
          defaultValue={search}
          placeholder="Search products..."
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white p-3 text-gray-900 outline-none transition-colors placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400"
        />

        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-gray-900 px-5 text-white transition-colors hover:bg-gray-700 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          Search
        </button>

        <Link
          href="/admin/products"
          className="rounded-lg border border-gray-300 px-5 py-3 transition-colors hover:bg-gray-200 dark:border-gray-600 dark:hover:bg-gray-800"
        >
          Reset
        </Link>
      </form>

      {/* Product Count */}
      <p className="mb-4 text-gray-500 dark:text-gray-400">
        Showing {products.length} of {total} products
      </p>

      {/* Product Table */}
      <ProductTable products={serializedProducts} />

      {/* Pagination */}
      <div className="mt-6 flex items-center justify-between gap-3">
        {page > 1 ? (
          <Link
            href={pageUrl(page - 1)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
          >
            Previous
          </Link>
        ) : (
          <span />
        )}

        <span className="text-sm text-gray-600 dark:text-gray-300">
          Page {page} of {Math.max(1, pages)}
        </span>

        {page < pages ? (
          <Link
            href={pageUrl(page + 1)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800"
          >
            Next
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}

export default function AdminProductsPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <p className="text-gray-600 dark:text-gray-300">
          Loading products...
        </p>
      }
    >
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}
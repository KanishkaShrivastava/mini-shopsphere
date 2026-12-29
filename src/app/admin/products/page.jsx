import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import ProductTable from "@/src/components/admin/ProductTable";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";

async function ProductsContent({
  searchParams,
}) {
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
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">
          Product Management
        </h1>

        <Link
          href="/admin/products/add"
          className="bg-blue-600 text-white px-5 py-3 rounded-lg"
        >
          + Add Product
        </Link>
      </div>

      <form
        action="/admin/products"
        method="GET"
        className="flex gap-3 mb-5"
      >
        <input
          name="search"
          defaultValue={search}
          placeholder="Search products..."
          className="border rounded-lg p-3 flex-1"
        />

        <button
          type="submit"
          className="bg-gray-900 text-white px-5 rounded-lg"
        >
          Search
        </button>

        <Link
          href="/admin/products"
          className="border rounded-lg px-5 py-3"
        >
          Reset
        </Link>
      </form>

      <p className="text-gray-500 mb-4">
        Showing {products.length} of {total} products
      </p>

      <ProductTable products={serializedProducts} />

      <div className="flex items-center justify-between mt-6">

        {page > 1 ? (
          <Link
            href={pageUrl(page - 1)}
            className="border bg-white px-4 py-2 rounded-lg"
          >
            Previous
          </Link>
        ) : <span />}

        <span>
          Page {page} of {Math.max(1, pages)}
        </span>

        {page < pages ? (
          <Link
            href={pageUrl(page + 1)}
            className="border bg-white px-4 py-2 rounded-lg"
          >
            Next
          </Link>
        ) : <span />}

      </div>
    </div>
  );
}

export default function AdminProductsPage({ searchParams }) {
  return (
    <Suspense fallback={<p>Loading products...</p>}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}
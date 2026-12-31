import { Suspense } from "react";
import { io } from "next/cache";
import connectDB from "@/lib/mongodb";
import {
  buildProductFilter,
  buildProductSort,
} from "@/lib/productQuery";

import Product from "@/src/models/Product";
import ProductCard from "@/src/components/ProductCard";
import ProductFilters from "@/src/components/ProductFilters";
import Pagination from "@/src/components/Pagination";

export const metadata = {
  title: "Products",
  description:
    "Search, filter, and sort products on Mini ShopSphere.",
};

async function ProductsResults({ searchParams }) {
  const params = await searchParams;

  const search = params.search || "";
  const category = params.category || "";
  const sort = params.sort || "";

  const parsedPage = Number.parseInt(params.page || "1", 10);

  const page = Math.max(
    1,
    Number.isNaN(parsedPage) ? 1 : parsedPage
  );

  const limit = 6;
  const skip = (page - 1) * limit;

  const filter = buildProductFilter({ search, category });
  const sortOption = buildProductSort(sort);

  let products = [];
  let total = 0;
  let dbError = false;

  await io();

  try {
    await connectDB();

    const [fetchedProducts, totalCount] = await Promise.all([
      Product.find(filter)
        .select("name price image category")
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments(filter),
    ]);

    products = fetchedProducts;
    total = totalCount;
  } catch (error) {
    console.error("Failed to load products:", error);
    dbError = true;
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <>
      <Suspense
        fallback={
          <p className="text-gray-500 dark:text-gray-400">
            Loading filters...
          </p>
        }
      >
        <ProductFilters />
      </Suspense>

      {dbError ? (
        <div className="
          my-6 rounded-xl border p-4 text-sm
          border-amber-300 bg-amber-50 text-amber-800
          dark:border-amber-700 dark:bg-amber-950
          dark:text-amber-200
        ">
          Unable to connect to MongoDB. Make sure MongoDB
          is running and <code>MONGODB_URI</code> is set
          in <code>.env.local</code>.
        </div>
      ) : (
        <>
          <p className="
            my-4 text-sm text-gray-600 dark:text-gray-400
          ">
            Showing {products.length} of {total} products
          </p>

          {products.length === 0 ? (
            <div className="
              rounded-xl border p-8 text-center
              border-gray-200 dark:border-slate-700
              bg-white dark:bg-slate-900
              text-gray-600 dark:text-gray-400
            ">
              No products found.
            </div>
          ) : (
            <div className="
              grid grid-cols-1 gap-6
              sm:grid-cols-2 lg:grid-cols-3
            ">
              {products.map((product, index) => (
                <ProductCard
                  key={product._id.toString()}
                  priority={index === 0}
                  product={{
                    id: product._id.toString(),
                    name: product.name,
                    price: product.price,
                    image: product.image || "",
                    category: product.category,
                  }}
                />
              ))}
            </div>
          )}

          <Suspense
            fallback={
              <p className="text-gray-500 dark:text-gray-400">
                Loading pagination...
              </p>
            }
          >
            <Pagination
              currentPage={page}
              totalPages={totalPages}
            />
          </Suspense>
        </>
      )}
    </>
  );
}

export default function ProductsPage({ searchParams }) {
  return (
    <main className="mx-auto max-w-7xl p-6">
      <h1 className="
        mb-6 text-3xl font-bold
        text-gray-900 dark:text-gray-100
      ">
        Products
      </h1>

      <Suspense
        fallback={
          <p className="text-gray-500 dark:text-gray-400">
            Loading products...
          </p>
        }
      >
        <ProductsResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
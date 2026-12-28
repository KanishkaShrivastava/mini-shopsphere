import { Suspense } from "react";
import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import type { IProduct } from "@/src/models/Product";
import ProductCard from "@/src/components/ProductCard";
import ProductFilters from "@/src/components/ProductFilters";
import Pagination from "@/src/components/Pagination";

type SearchParams = {
  search?: string;
  category?: string;
  sort?: string;
  page?: string;
};

type PageProps = {
  searchParams: Promise<SearchParams>;
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function ProductsResults({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const search = (params.search || "").trim();
  const category = (params.category || "").trim();
  const sort = params.sort || "";

  const parsedPage = Number.parseInt(params.page || "1", 10);
  const page = Math.max(1, Number.isNaN(parsedPage) ? 1 : parsedPage);

  const limit = 6;
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (search) {
    filter.name = {
      $regex: escapeRegex(search),
      $options: "i",
    };
  }

  if (category) {
    filter.category = {
      $regex: `^${escapeRegex(category)}$`,
      $options: "i",
    };
  }

  let sortOption: Record<string, 1 | -1> = {
    createdAt: -1,
    _id: -1,
  };

  if (sort === "asc") {
    sortOption = { price: 1, _id: 1 };
  } else if (sort === "desc") {
    sortOption = { price: -1, _id: -1 };
  }

  let products: IProduct[] = [];
  let total = 0;
  let dbError = false;

  try {
    await connectDB();

    const [fetchedProducts, totalCount] = await Promise.all([
      Product.find(filter)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    products = fetchedProducts as IProduct[];
    total = totalCount;
  } catch (error) {
    console.error("Failed to load products:", error);
    dbError = true;
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <>
      <Suspense fallback={<p>Loading filters...</p>}>
        <ProductFilters />
      </Suspense>

      {dbError ? (
        <div className="my-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          Unable to connect to MongoDB. Make sure MongoDB is running and{" "}
          <code>MONGODB_URI</code> is set in <code>.env.local</code>.
        </div>
      ) : (
        <>
          <p className="my-4 text-sm text-gray-600">
            Showing {products.length} of {total} products
          </p>

          {products.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-600">
              No products found.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product._id.toString()}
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

          <Suspense fallback={<p>Loading pagination...</p>}>
            <Pagination currentPage={page} totalPages={totalPages} />
          </Suspense>
        </>
      )}
    </>
  );
}

export default function ProductsPage({ searchParams }: PageProps) {
  return (
    <main className="mx-auto max-w-7xl p-6">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Products</h1>

      <Suspense fallback={<p className="text-gray-500">Loading products...</p>}>
        <ProductsResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

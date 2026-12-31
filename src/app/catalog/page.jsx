import { cacheLife, cacheTag } from "next/cache";
import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import ProductCard from "@/src/components/ProductCard";

export const metadata = {
  title: "Catalog",
  description:
    "Browse the cached product catalog on Mini ShopSphere.",
};

export default async function Catalog() {
  "use cache";

  cacheTag("products");

  cacheLife({
    stale: 300,
    revalidate: 300,
    expire: 600,
  });

  let products = [];
  let dbError = false;

  try {
    await connectDB();

    products = await Product.find()
      .select("name price image category")
      .sort({ createdAt: -1, _id: -1 })
      .lean();
  } catch (error) {
    console.error("Failed to load catalog:", error);
    dbError = true;
  }

  return (
    <section className="mx-auto max-w-6xl p-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">
        Product Catalog
      </h1>

      {dbError ? (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
          Catalog is currently unavailable. Connect MongoDB via{" "}
          <code>MONGODB_URI</code> to display stored products.
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
          No products in catalog yet. Add products via{" "}
          <code>POST /api/products</code>.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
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
    </section>
  );
}
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import AddToCartButton from "@/src/components/AddToCartButton";

async function ProductDetails({ params }) {
  const { id } = await params;

  if (!mongoose.isValidObjectId(id)) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Invalid Product ID
        </h1>

        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Product ID: {id}
        </p>

        <Link
          href="/products"
          className="mt-4 inline-block text-sm font-medium
                     text-blue-600 dark:text-blue-400 hover:underline"
        >
          &larr; Back to Products
        </Link>
      </main>
    );
  }

  let product = null;
  let dbError = false;

  try {
    await connectDB();
    product = await Product.findById(id).lean();
  } catch (error) {
    console.error("Failed to load product detail:", error);
    dbError = true;
  }

  if (dbError) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <div className="
          rounded-xl border p-4 text-sm
          border-amber-300 bg-amber-50 text-amber-800
          dark:border-amber-700 dark:bg-amber-950
          dark:text-amber-200
        ">
          Unable to load product details because MongoDB is unavailable.
        </div>

        <Link
          href="/products"
          className="mt-4 inline-block text-sm font-medium
                     text-blue-600 dark:text-blue-400 hover:underline"
        >
          &larr; Back to Products
        </Link>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Product Not Found
        </h1>

        <p className="mt-2 text-gray-600 dark:text-gray-400">
          No product exists with ID: {id}
        </p>

        <Link
          href="/products"
          className="mt-4 inline-block text-sm font-medium
                     text-blue-600 dark:text-blue-400 hover:underline"
        >
          &larr; Back to Products
        </Link>
      </main>
    );
  }

  const productId = product._id.toString();

  return (
    <main className="mx-auto max-w-5xl p-8">
      <Link
        href="/products"
        className="mb-6 inline-block text-sm font-medium
                   text-blue-600 dark:text-blue-400 hover:underline"
      >
        &larr; Back to Products
      </Link>

      <div className="
        grid grid-cols-1 gap-8 rounded-2xl border
        border-gray-200 dark:border-slate-700
        bg-white dark:bg-slate-900
        p-6 shadow-sm md:grid-cols-2
        transition-colors duration-300
      ">
        <div className="
          relative h-80 w-full overflow-hidden rounded-xl
          bg-gray-100 dark:bg-slate-800
        ">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 50vw"
              loading="eager"
              fetchPriority="high"
            />
          ) : (
            <div className="
              flex h-full w-full items-center justify-center
              text-gray-400 dark:text-gray-500
            ">
              No Image Available
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <span className="
            text-xs font-semibold uppercase tracking-wide
            text-blue-600 dark:text-blue-400
          ">
            {product.category || "General"}
          </span>

          <h1 className="
            mt-2 text-3xl font-bold
            text-gray-900 dark:text-gray-100
          ">
            {product.name}
          </h1>

          <p className="
            mt-3 text-2xl font-bold
            text-gray-900 dark:text-gray-100
          ">
            ₹{(product.price ?? 0).toLocaleString("en-IN")}
          </p>

          <p className="
            mt-4 leading-relaxed
            text-gray-600 dark:text-gray-300
          ">
            {product.description ||
              "No description provided for this product."}
          </p>

          <p className="
            mt-4 text-sm text-gray-500 dark:text-gray-400
          ">
            Stock available: {product.stock ?? 0}
          </p>

          <div className="mt-auto pt-6">
            <AddToCartButton
              product={{
                id: productId,
                name: product.name,
                price: product.price ?? 0,
                image: product.image || "",
              }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Page({ params }) {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-gray-500 dark:text-gray-400">
          Loading product...
        </p>
      }
    >
      <ProductDetails params={params} />
    </Suspense>
  );
}
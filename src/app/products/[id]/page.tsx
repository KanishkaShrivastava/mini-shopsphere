import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import type { IProduct } from "@/src/models/Product";
import AddToCartButton from "@/src/components/AddToCartButton";

type Props = {
  params: Promise<{ id: string }>;
};

async function ProductDetails({ params }: Props) {
  const { id } = await params;

  if (!mongoose.isValidObjectId(id)) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <h1 className="text-2xl font-bold text-gray-900">Invalid Product ID</h1>
        <p className="mt-2 text-gray-600">Product ID: {id}</p>
        <Link
          href="/products"
          className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline"
        >
          &larr; Back to Products
        </Link>
      </main>
    );
  }

  let product: IProduct | null = null;
  let dbError = false;

  try {
    await connectDB();
    product = (await Product.findById(id).lean()) as IProduct | null;
  } catch (error) {
    console.error("Failed to load product detail:", error);
    dbError = true;
  }

  if (dbError) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
          Unable to load product details because MongoDB is unavailable.
        </div>
        <Link
          href="/products"
          className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline"
        >
          &larr; Back to Products
        </Link>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <h1 className="text-2xl font-bold text-gray-900">Product Not Found</h1>
        <p className="mt-2 text-gray-600">No product exists with ID: {id}</p>
        <Link
          href="/products"
          className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline"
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
        className="mb-6 inline-block text-sm font-medium text-blue-600 hover:underline"
      >
        &larr; Back to Products
      </Link>

      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <div className="relative h-80 w-full overflow-hidden rounded-xl bg-gray-100">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-400">
              No Image Available
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            {product.category || "General"}
          </span>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            {product.name}
          </h1>
          <p className="mt-3 text-2xl font-bold text-gray-900">
            ₹{product.price.toLocaleString("en-IN")}
          </p>
          <p className="mt-4 text-gray-600 leading-relaxed">
            {product.description || "No description provided for this product."}
          </p>
          <p className="mt-4 text-sm text-gray-500">
            Stock available: {product.stock ?? 0}
          </p>

          <div className="mt-auto pt-6">
            <AddToCartButton
              product={{
                id: productId,
                name: product.name,
                price: product.price,
                image: product.image || "",
              }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-8 text-gray-500">Loading product...</p>}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

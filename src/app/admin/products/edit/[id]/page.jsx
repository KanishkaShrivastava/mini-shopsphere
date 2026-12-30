import connectDB from "@/lib/mongodb";
import Product from "@/src/models/Product";
import ProductForm from "@/src/components/admin/ProductForm";
import { notFound } from "next/navigation";
import mongoose from "mongoose";

import { io } from "next/cache";

export default async function EditProductPage({ params }) {
  const { id } = await params;

  if (!mongoose.isValidObjectId(id)) {
    notFound();
  }
  await io();

  await connectDB();

  const product = await Product.findById(id).lean();

  if (!product) {
    notFound();
  }

  const serializedProduct = JSON.parse(
    JSON.stringify(product)
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">
        Edit Product
      </h1>

      <ProductForm product={serializedProduct} />
    </div>
  );
}
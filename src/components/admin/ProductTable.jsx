"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProductTable({ products }) {
  const router = useRouter();

  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setDeleting(id);
    setError("");

    try {
      const response = await fetch(
        `/api/admin/products/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      router.refresh();

    } catch (error) {
      setError(error.message);

    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border overflow-x-auto">

      {error && (
        <p className="p-4 text-red-600">{error}</p>
      )}

      <table className="w-full text-left">

        <thead className="bg-gray-100">
          <tr>
            <th className="p-4">Product</th>
            <th className="p-4">Category</th>
            <th className="p-4">Price</th>
            <th className="p-4">Stock</th>
            <th className="p-4">Actions</th>
          </tr>
        </thead>

        <tbody>
          {products.map((product) => (
            <tr
              key={product._id}
              className="border-t hover:bg-gray-50"
            >
              <td className="p-4 font-medium">
                {product.name}
              </td>

              <td className="p-4">
                {product.category}
              </td>

              <td className="p-4">
                ₹{product.price.toLocaleString("en-IN")}
              </td>

              <td className="p-4">
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    product.stock === 0
                      ? "bg-red-100 text-red-700"
                      : product.stock <= 5
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-green-100 text-green-700"
                  }`}
                >
                  {product.stock}
                </span>
              </td>

              <td className="p-4">
                <div className="flex gap-3">
                  <Link
                    href={`/admin/products/edit/${product._id}`}
                    className="text-blue-600 hover:underline"
                  >
                    Edit
                  </Link>

                  <button
                    onClick={() => handleDelete(product._id)}
                    disabled={deleting === product._id}
                    className="text-red-600 hover:underline"
                  >
                    {deleting === product._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </td>
            </tr>
          ))}

          {products.length === 0 && (
            <tr>
              <td colSpan="5" className="p-8 text-center">
                No products found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
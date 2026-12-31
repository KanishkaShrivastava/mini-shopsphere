"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProductTable({ products = [] }) {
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
        throw new Error(data.message || "Failed to delete product");
      }

      router.refresh();

    } catch (error) {
      setError(error.message);

    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800
                    text-gray-900 dark:text-white
                    rounded-xl border border-gray-200 dark:border-gray-700
                    overflow-x-auto shadow-sm">

      {error && (
        <p className="p-4 text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <table className="w-full text-left">

        <thead className="bg-gray-100 dark:bg-gray-900
                          text-gray-700 dark:text-gray-300">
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
              className="border-t border-gray-200 dark:border-gray-700
                         hover:bg-gray-50 dark:hover:bg-gray-700
                         transition-colors"
            >
              <td className="p-4 font-medium">
                {product.name}
              </td>

              <td className="p-4 text-gray-600 dark:text-gray-300">
                {product.category}
              </td>

              <td className="p-4">
                ₹{product.price.toLocaleString("en-IN")}
              </td>

              <td className="p-4">
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    product.stock === 0
                      ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400"
                      : product.stock <= 5
                        ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400"
                        : "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                  }`}
                >
                  {product.stock}
                </span>
              </td>

              <td className="p-4">
                <div className="flex gap-3">
                  <Link
                    href={`/admin/products/edit/${product._id}`}
                    className="text-blue-600 dark:text-blue-400
                               hover:underline"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(product._id)}
                    disabled={deleting === product._id}
                    className="text-red-600 dark:text-red-400
                               hover:underline disabled:opacity-50
                               disabled:cursor-not-allowed"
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
              <td
                colSpan="5"
                className="p-8 text-center text-gray-500 dark:text-gray-400"
              >
                No products found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
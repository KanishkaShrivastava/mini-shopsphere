"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const categories = [
  "Electronics",
  "Fashion",
  "Home",
  "Accessories"
];

export default function ProductForm({ product = null }) {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: product?.name || "",
    price: product?.price ?? "",
    category: product?.category || "",
    description: product?.description || "",
    image: product?.image || "",
    stock: product?.stock ?? "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const url = product
        ? `/api/admin/products/${product._id}`
        : "/api/admin/products";

      const response = await fetch(url, {
        method: product ? "PUT" : "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          stock: Number(formData.stock),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      router.push("/admin/products");
      router.refresh();

    } catch (error) {
      setError(error.message || "Something went wrong");

    } finally {
      setLoading(false);
    }
  };

  const inputStyle =
    "w-full border border-gray-300 rounded-lg p-3 " +
    "outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border p-6 space-y-5"
    >
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded-lg">
          {error}
        </div>
      )}

      <div>
        <label className="block font-medium mb-2">
          Product Name
        </label>

        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          className={inputStyle}
          required
        />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div>
          <label className="block font-medium mb-2">
            Price
          </label>

          <input
            type="number"
            name="price"
            min="0"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            className={inputStyle}
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-2">
            Stock
          </label>

          <input
            type="number"
            name="stock"
            min="0"
            step="1"
            value={formData.stock}
            onChange={handleChange}
            className={inputStyle}
            required
          />
        </div>
      </div>

      <div>
        <label className="block font-medium mb-2">
          Category
        </label>

        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          className={inputStyle}
          required
        >
          <option value="">Select category</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block font-medium mb-2">
          Description
        </label>

        <textarea
          name="description"
          rows="4"
          value={formData.description}
          onChange={handleChange}
          className={inputStyle}
          required
        />
      </div>

      <div>
        <label className="block font-medium mb-2">
          Image URL
        </label>

        <input
          type="url"
          name="image"
          value={formData.image}
          onChange={handleChange}
          placeholder="https://images.unsplash.com/..."
          className={inputStyle}
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg
                     hover:bg-blue-700 disabled:opacity-50"
        >
          {loading
            ? "Saving..."
            : product
              ? "Update Product"
              : "Add Product"}
        </button>

        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="border px-6 py-3 rounded-lg"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
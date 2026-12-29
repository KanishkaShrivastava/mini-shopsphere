"use client";

import { useRouter, useSearchParams } from "next/navigation";

const CATEGORIES = [
  "Electronics",
  "Fashion",
  "Home",
  "Accessories",
  "Books",
];

export default function ProductFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentSearch = searchParams.get("search") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentSort = searchParams.get("sort") ?? "";

  const updateParams = (updates) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    params.delete("page");
    const query = params.toString();
    router.push(query ? `/products?${query}` : "/products");
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const search = String(formData.get("search") ?? "").trim();
    updateParams({ search });
  };

  const handleReset = () => {
    router.push("/products");
  };

  const hasFilters = Boolean(currentSearch || currentCategory || currentSort);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <input
          key={currentSearch}
          name="search"
          type="text"
          defaultValue={currentSearch}
          placeholder="Search products..."
          aria-label="Search products"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
        />

        <select
          value={currentCategory}
          onChange={(e) => updateParams({ category: e.target.value })}
          aria-label="Filter by category"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={currentSort}
          onChange={(e) => updateParams({ sort: e.target.value })}
          aria-label="Sort products"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none"
        >
          <option value="">Newest First</option>
          <option value="asc">Price: Low to High</option>
          <option value="desc">Price: High to Low</option>
        </select>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors cursor-pointer"
        >
          Search
        </button>

        {hasFilters ? (
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Clear
          </button>
        ) : null}
      </form>
    </div>
  );
}

import Link from "next/link";

const CATEGORIES = [
  {
    name: "Electronics",
    description: "Audio, laptops, and everyday tech",
  },
  {
    name: "Fashion",
    description: "Apparel, footwear, and essentials",
  },
  {
    name: "Home",
    description: "Furniture, lighting, and decor",
  },
  {
    name: "Accessories",
    description: "Bags, watches, and add-ons",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12">

      {/* Hero Section */}
      <section className="
        rounded-2xl p-8 sm:p-12 text-white shadow-lg
        bg-linear-to-r from-blue-600 to-indigo-700
        dark:from-blue-900 dark:to-indigo-950
      ">
        <h1 className="text-3xl font-bold sm:text-5xl">
          Welcome to Mini ShopSphere
        </h1>

        <p className="mt-4 max-w-2xl text-base text-blue-100 sm:text-lg">
          Browse curated products with search, category filters,
          sorting, pagination, and an instant shopping cart.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/products"
            className="
              rounded-lg px-6 py-3 text-sm font-semibold
              bg-white text-blue-700 hover:bg-blue-50
              dark:bg-slate-100 dark:text-blue-900
              dark:hover:bg-white
              transition-colors
            "
          >
            Browse Products
          </Link>

          <Link
            href="/catalog"
            className="
              rounded-lg border border-white/40
              px-6 py-3 text-sm font-semibold text-white
              hover:bg-white/10 transition-colors
            "
          >
            View Catalog
          </Link>
        </div>
      </section>

      {/* Categories Section */}
      <section className="mt-12">
        <h2 className="
          text-2xl font-bold
          text-gray-900 dark:text-gray-100
        ">
          Shop by Category
        </h2>

        <div className="
          mt-6 grid grid-cols-1 gap-5
          sm:grid-cols-2 lg:grid-cols-4
        ">
          {CATEGORIES.map((category) => (
            <Link
              key={category.name}
              href={`/products?category=${encodeURIComponent(category.name)}`}
              className="
                rounded-xl p-5 shadow-sm
                border border-gray-200 dark:border-slate-700
                bg-white dark:bg-slate-900
                hover:border-blue-400 dark:hover:border-blue-500
                hover:shadow-md transition-all duration-300
              "
            >
              <h3 className="
                text-lg font-semibold
                text-gray-900 dark:text-gray-100
              ">
                {category.name}
              </h3>

              <p className="
                mt-1 text-sm
                text-gray-600 dark:text-gray-400
              ">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
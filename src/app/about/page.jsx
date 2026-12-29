import { cacheLife } from "next/cache";

export const metadata = {
  title: "About Us | Mini ShopSphere",
  description: "Learn about Mini ShopSphere.",
};

export default async function About() {
  // SSG Function
  "use cache";
  cacheLife("max");

  return (
    <section className="max-w-4xl mx-auto p-8">
      <h1 className="text-4xl font-bold mb-4">
        About Us
      </h1>

      <p className="text-lg text-gray-600">
        Mini ShopSphere is an e-commerce application
        built using Next.js, JavaScript and MongoDB.
      </p>
    </section>
  );
}

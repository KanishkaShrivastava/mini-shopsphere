"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/src/context/cartContext";

export default function ProductCard({
  product,
  priority = false,
}) {
  const { addToCart } = useCart();

  const [added, setAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleAdd = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });

    setAdded(true);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setAdded(false);
      timerRef.current = null;
    }, 1200);
  };

  const showImage =
    Boolean(product.image) && !imgFailed;

  return (
    <article
      className="flex flex-col rounded-xl
                 border border-gray-200 dark:border-gray-700
                 bg-white dark:bg-gray-800
                 overflow-hidden shadow-sm
                 hover:shadow-md transition-all"
    >
      <Link
        href={`/products/${product.id}`}
        className="relative block h-48 w-full
                   bg-gray-100 dark:bg-gray-700"
      >
        {showImage ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            onError={() => setImgFailed(true)}
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
          />
        ) : (
          <div
            className="flex h-full w-full items-center
                       justify-center text-sm font-medium
                       text-gray-400 dark:text-gray-300"
          >
            No Image
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">

        {product.category && (
          <span
            className="mb-1 text-xs font-medium uppercase
                       tracking-wide text-blue-600
                       dark:text-blue-400"
          >
            {product.category}
          </span>
        )}

        <Link
          href={`/products/${product.id}`}
          className="text-lg font-semibold
                     text-gray-900 dark:text-white
                     hover:text-blue-600 dark:hover:text-blue-400
                     line-clamp-1 transition-colors"
        >
          {product.name}
        </Link>

        <p
          className="mt-1 text-xl font-bold
                     text-gray-900 dark:text-gray-100"
        >
          ₹{(product.price ?? 0).toLocaleString("en-IN")}
        </p>

        <div className="mt-auto flex items-center gap-2 pt-4">

          <button
            type="button"
            onClick={handleAdd}
            className={`flex-1 rounded-lg px-4 py-2
                        text-sm font-medium text-white
                        transition-colors cursor-pointer ${
              added
                ? "bg-green-600 hover:bg-green-700"
                : "bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            }`}
          >
            {added ? "Added!" : "Add to Cart"}
          </button>

          <Link
            href={`/products/${product.id}`}
            className="rounded-lg border
                       border-gray-300 dark:border-gray-600
                       px-3 py-2 text-sm font-medium
                       text-gray-700 dark:text-gray-200
                       hover:bg-gray-50 dark:hover:bg-gray-700
                       transition-colors"
          >
            Details
          </Link>

        </div>
      </div>
    </article>
  );
}
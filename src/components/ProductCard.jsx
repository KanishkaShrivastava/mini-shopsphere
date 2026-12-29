"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/src/context/cartContext";

export default function ProductCard({ product }) {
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

  const showImage = Boolean(product.image) && !imgFailed;

  return (
    <article className="flex flex-col rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <Link
        href={`/products/${product.id}`}
        className="relative block h-48 w-full bg-gray-100"
      >
        {showImage ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm font-medium text-gray-400">
            No Image
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {product.category ? (
          <span className="mb-1 text-xs font-medium uppercase tracking-wide text-blue-600">
            {product.category}
          </span>
        ) : null}

        <Link
          href={`/products/${product.id}`}
          className="text-lg font-semibold text-gray-900 hover:text-blue-600 line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xl font-bold text-gray-900">
          ₹{(product.price ?? 0).toLocaleString("en-IN")}
        </p>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors cursor-pointer"
          >
            {added ? "Added!" : "Add to Cart"}
          </button>

          <Link
            href={`/products/${product.id}`}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

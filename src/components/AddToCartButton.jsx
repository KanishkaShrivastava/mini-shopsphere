"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/src/context/cartContext";

export default function AddToCartButton({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleClick = () => {
    addToCart(product);
    setAdded(true);

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setAdded(false);
      timerRef.current = null;
    }, 1200);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`rounded-lg px-6 py-3 text-sm font-semibold
                  text-white transition-colors cursor-pointer ${
        added
          ? "bg-green-600 hover:bg-green-700 dark:bg-green-700"
          : "bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
      }`}
    >
      {added ? "Added to Cart!" : "Add to Cart"}
    </button>
  );
}
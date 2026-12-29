"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

const STORAGE_KEY = "mini_shopsphere_cart";
const CART_EVENT = "mini_shopsphere_cart_change";
const SERVER_CART = [];

let cachedRaw = null;
let cachedCart = SERVER_CART;

function readCartFromStorage() {
  if (typeof window === "undefined") {
    return SERVER_CART;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedCart;
    }

    cachedRaw = raw;
    if (!raw) {
      cachedCart = SERVER_CART;
      return cachedCart;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      cachedCart = SERVER_CART;
      return cachedCart;
    }

    cachedCart = parsed.filter(
      (item) =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.price === "number" &&
        Number.isFinite(item.price) &&
        item.price >= 0 &&
        typeof item.quantity === "number" &&
        Number.isFinite(item.quantity) &&
        item.quantity > 0
    );
    return cachedCart;
  } catch {
    return SERVER_CART;
  }
}

function writeCartToStorage(items) {
  if (typeof window === "undefined") return;

  try {
    const serialized = JSON.stringify(items);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedCart = items;
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function subscribeToCart(callback) {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(CART_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CART_EVENT, callback);
  };
}

function subscribeNoop() {
  return () => {};
}

const CartContext = createContext(undefined);

export function CartProvider({ children }) {
  const cart = useSyncExternalStore(
    subscribeToCart,
    readCartFromStorage,
    () => SERVER_CART
  );

  const loaded = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || typeof product.id !== "string" || !product.id) {
      return;
    }

    const parsedQty = Number(quantity);
    const amount = Number.isFinite(parsedQty)
      ? Math.max(1, Math.floor(parsedQty))
      : 1;
    const price =
      typeof product.price === "number" && Number.isFinite(product.price) && product.price >= 0
        ? product.price
        : 0;

    const current = readCartFromStorage();
    const existing = current.find((item) => item.id === product.id);

    const updated = existing
      ? current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
      : [
          ...current,
          {
            id: product.id,
            name: String(product.name || ""),
            price,
            image: typeof product.image === "string" ? product.image : "",
            quantity: amount,
          },
        ];

    writeCartToStorage(updated);
  }, []);

  const removeFromCart = useCallback((id) => {
    const current = readCartFromStorage();
    writeCartToStorage(current.filter((item) => item.id !== id));
  }, []);

  const increaseQuantity = useCallback((id) => {
    const current = readCartFromStorage();
    writeCartToStorage(
      current.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }, []);

  const decreaseQuantity = useCallback((id) => {
    const current = readCartFromStorage();
    writeCartToStorage(
      current
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => {
    writeCartToStorage([]);
  }, []);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalPrice = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      loaded,
      totalItems,
      totalPrice,
      addToCart,
      removeFromCart,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
    }),
    [
      cart,
      loaded,
      totalItems,
      totalPrice,
      addToCart,
      removeFromCart,
      increaseQuantity,
      decreaseQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

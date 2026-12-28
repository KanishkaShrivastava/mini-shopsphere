"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
};

type AddToCartInput = {
  id: string;
  name: string;
  price: number;
  image?: string;
};

type CartContextValue = {
  cart: CartItem[];
  loaded: boolean;
  totalItems: number;
  totalPrice: number;
  addToCart: (product: AddToCartInput, quantity?: number) => void;
  removeFromCart: (id: string) => void;
  increaseQuantity: (id: string) => void;
  decreaseQuantity: (id: string) => void;
  clearCart: () => void;
};

const STORAGE_KEY = "mini_shopsphere_cart";
const CART_EVENT = "mini_shopsphere_cart_change";
const SERVER_CART: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedCart: CartItem[] = SERVER_CART;

function readCartFromStorage(): CartItem[] {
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
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.price === "number" &&
        typeof item.quantity === "number" &&
        item.quantity > 0
    );
    return cachedCart;
  } catch {
    return SERVER_CART;
  }
}

function writeCartToStorage(items: CartItem[]): void {
  if (typeof window === "undefined") return;

  try {
    const serialized = JSON.stringify(items);
    cachedRaw = serialized;
    cachedCart = items;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function subscribeToCart(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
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

function subscribeNoop(): () => void {
  return () => {};
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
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

  const addToCart = useCallback((product: AddToCartInput, quantity = 1) => {
    const amount = Math.max(1, Math.floor(quantity));
    const current = readCartFromStorage();
    const existing = current.find((item) => item.id === product.id);

    const updated = existing
      ? current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
      : [...current, { ...product, quantity: amount }];

    writeCartToStorage(updated);
  }, []);

  const removeFromCart = useCallback((id: string) => {
    const current = readCartFromStorage();
    writeCartToStorage(current.filter((item) => item.id !== id));
  }, []);

  const increaseQuantity = useCallback((id: string) => {
    const current = readCartFromStorage();
    writeCartToStorage(
      current.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  }, []);

  const decreaseQuantity = useCallback((id: string) => {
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

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

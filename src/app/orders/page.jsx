"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/src/context/AuthContext";

export default function OrdersPage() {
  const { user, loading } = useAuth();

  const [orders, setOrders] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading || !user) return;

    const fetchOrders = async () => {
      try {
        const response = await fetch("/api/orders", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch orders");
        }

        setOrders(data.orders);
      } catch (error) {
        setError(error.message);
      } finally {
        setFetching(false);
      }
    };

    fetchOrders();
  }, [user, loading]);

  if (loading) {
    return (
      <p className="p-8 text-gray-700 dark:text-gray-300">
        Loading...
      </p>
    );
  }

  if (!user) {
    return (
      <div className="p-8">
        <Link
          href="/login"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          Login to view orders
        </Link>
      </div>
    );
  }

  if (fetching) {
    return (
      <p className="p-8 text-gray-700 dark:text-gray-300">
        Loading orders...
      </p>
    );
  }

  return (
    <section className="mx-auto max-w-4xl p-8">
      <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">
        My Orders
      </h1>

      {error && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {!error && orders.length === 0 && (
        <p className="text-gray-600 dark:text-gray-300">
          You haven't placed any orders yet.
        </p>
      )}

      {orders.map((order) => (
        <div
          key={order._id}
          className="mb-5 rounded-xl border border-gray-200 bg-white p-5 text-gray-900 shadow-sm transition-colors dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
        >
          <div className="mb-4 flex flex-wrap justify-between gap-2">
            <h2 className="font-semibold">
              Order #{order._id}
            </h2>

            <span className="rounded bg-blue-100 px-3 py-1 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
              {order.status}
            </span>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-400">
            Date:{" "}
            {new Date(order.createdAt).toLocaleDateString("en-IN")}
          </p>

          {order.items.map((item, index) => (
            <div
              key={item._id || index}
              className="border-b border-gray-200 py-3 dark:border-gray-700"
            >
              <p className="font-medium">{item.name}</p>

              <p className="text-gray-600 dark:text-gray-300">
                Quantity: {item.quantity}
              </p>

              <p className="text-gray-600 dark:text-gray-300">
                Price: ₹{item.price.toLocaleString("en-IN")}
              </p>
            </div>
          ))}

          <p className="mt-4 text-lg font-bold">
            Total: ₹{order.totalAmount.toLocaleString("en-IN")}
          </p>

          <p className="text-gray-600 dark:text-gray-300">
            Payment: {order.paymentMethod}
          </p>
        </div>
      ))}
    </section>
  );
}
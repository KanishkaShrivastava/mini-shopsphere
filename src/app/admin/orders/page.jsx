"use client";

import { useEffect, useState } from "react";

const statuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch("/api/admin/orders", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch orders");
        }

        setOrders(data.orders);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    setError("");

    try {
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to update status");
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === id
            ? { ...order, status: data.order.status }
            : order
        )
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <p className="p-6 text-gray-700 dark:text-gray-300">
        Loading orders...
      </p>
    );
  }

  return (
    <section className="p-6 text-gray-900 dark:text-gray-100">
      <h1 className="mb-6 text-3xl font-bold">
        Manage Orders
      </h1>

      {error && (
        <p
          role="alert"
          className="mb-4 text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      {orders.length === 0 && !error && (
        <p className="text-gray-600 dark:text-gray-400">
          No orders found.
        </p>
      )}

      {orders.map((order) => (
        <div
          key={order._id}
          className="mb-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-colors dark:border-gray-700 dark:bg-gray-900"
        >
          <h2 className="mb-3 text-lg font-semibold">
            Order #{order._id}
          </h2>

          <div className="space-y-1 text-gray-700 dark:text-gray-300">
            <p>
              Customer: {order.user?.name || "Customer"}
            </p>

            <p>Email: {order.user?.email || "N/A"}</p>

            <p>Phone: {order.shippingAddress?.phone || "N/A"}</p>

            <p>
              Address: {order.shippingAddress?.addressLine},{" "}
              {order.shippingAddress?.city},{" "}
              {order.shippingAddress?.state} -{" "}
              {order.shippingAddress?.postalCode}
            </p>
          </div>

          <div className="my-4 rounded-lg bg-gray-100 p-4 dark:bg-gray-800">
            <h3 className="font-semibold">
              Ordered Products
            </h3>

            {order.items.map((item, index) => (
              <p
                key={item._id || index}
                className="py-1 text-gray-700 dark:text-gray-300"
              >
                {item.name} × {item.quantity} — ₹
                {(item.price * item.quantity).toLocaleString("en-IN")}
              </p>
            ))}
          </div>

          <p className="mb-3 text-lg font-bold">
            Total: ₹{order.totalAmount.toLocaleString("en-IN")}
          </p>

          <label
            htmlFor={`status-${order._id}`}
            className="mb-1 block font-medium"
          >
            Order Status
          </label>

          <select
            id={`status-${order._id}`}
            value={order.status}
            disabled={updatingId !== null}
            onChange={(e) =>
              updateStatus(order._id, e.target.value)
            }
            className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          {updatingId === order._id && (
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Updating status...
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
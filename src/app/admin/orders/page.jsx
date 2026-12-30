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
    return <p className="p-6">Loading orders...</p>;
  }

  return (
    <section className="p-6">
      <h1 className="mb-6 text-3xl font-bold">
        Manage Orders
      </h1>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      {orders.length === 0 && !error && (
        <p>No orders found.</p>
      )}

      {orders.map((order) => (
        <div
          key={order._id}
          className="mb-5 rounded-xl border bg-white p-5 shadow-sm"
        >
          <h2 className="mb-3 text-lg font-semibold">
            Order #{order._id}
          </h2>

          <p>
            Customer: {order.user?.name || "Customer"}
          </p>

          <p>Email: {order.user?.email}</p>

          <p>Phone: {order.shippingAddress.phone}</p>

          <p>
            Address: {order.shippingAddress.addressLine},{" "}
            {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} -{" "}
            {order.shippingAddress.postalCode}
          </p>

          <div className="my-4">
            <h3 className="font-semibold">Ordered Products</h3>

            {order.items.map((item) => (
              <p key={item._id} className="py-1">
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
            className="rounded-lg border px-4 py-2"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      ))}
    </section>
  );
}
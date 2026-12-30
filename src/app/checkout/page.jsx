"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useCart } from "@/src/context/cartContext";
import { useAuth } from "@/src/context/AuthContext";

export default function CheckoutPage() {
  const router = useRouter();

  const {
    cart,
    totalPrice,
    clearCart,
    loaded,
  } = useCart();

  const { user, loading } = useAuth();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState("");
  const requiredFields = [
  "fullName",
  "phone",
  "addressLine",
  "city",
  "state",
  "postalCode",
];

  const [missingFields, setMissingFields] = useState([]);

  const handleChange = (e) => {
  const { name, value } = e.target;

  setShippingAddress((prev) => ({
    ...prev,
    [name]: value,
  }));

  // Remove red highlighting when the field is filled
  if (value.trim()) {
    setMissingFields((prev) =>
      prev.filter((field) => field !== name)
    );
  }
};

  const handlePlaceOrder = async (e) => {
  e.preventDefault();

  if (placingOrder || cart.length === 0) return;

  // Check for empty mandatory fields
  const emptyFields = requiredFields.filter(
    (field) => !shippingAddress[field]?.trim()
  );

  if (emptyFields.length > 0) {
    setMissingFields(emptyFields);

    alert("Please fill in all mandatory shipping details.");

    return;
  }

  setMissingFields([]);
  setError("");
  setPlacingOrder(true);

  try {
    const items = cart.map((item) => ({
      product: item.id,
      quantity: item.quantity,
    }));

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        items,
        shippingAddress,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      setError(data.message || "Failed to place order");
      return;
    }

    clearCart();

    router.replace("/orders");
    router.refresh();
  } catch (error) {
    setError("Something went wrong. Please try again.");
  } finally {
    setPlacingOrder(false);
  }
};

  if (!loaded || loading) {
    return <p className="p-8">Loading checkout...</p>;
  }

  if (!user || user.role !== "customer") {
    return (
      <div className="mx-auto max-w-2xl p-8">
        <h1 className="mb-4 text-2xl font-bold">
          Customer login required
        </h1>

        <Link
          href="/login?redirect=/checkout"
          className="rounded bg-blue-600 px-5 py-2 text-white"
        >
          Login
        </Link>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="p-8">
        <p>Your cart is empty.</p>

        <Link href="/products" className="text-blue-600">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-6xl p-6">
      <h1 className="mb-6 text-3xl font-bold">
        Checkout
      </h1>

      <div className="grid gap-6 md:grid-cols-2">
        <form
          noValidate
          onSubmit={handlePlaceOrder}
          className="space-y-4 rounded-xl border bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold">
            Shipping Details
          </h2>

          {[
  ["fullName", "Full Name"],
  ["phone", "Phone Number"],
  ["addressLine", "Address"],
  ["city", "City"],
  ["state", "State"],
  ["postalCode", "Postal Code"],
  ["country", "Country"],
].map(([name, label]) => (
  <div key={name}>
    <label
      htmlFor={name}
      className="mb-1 block text-sm font-medium"
    >
      {label}

      {requiredFields.includes(name) && (
        <span className="ml-1 text-red-600">*</span>
      )}
    </label>

    <input
      id={name}
      name={name}
      value={shippingAddress[name]}
      onChange={handleChange}
      type={name === "phone" ? "tel" : "text"}
      aria-required={requiredFields.includes(name)}
      aria-invalid={missingFields.includes(name)}
      className={`w-full rounded-lg border px-3 py-2 outline-none
        ${
          missingFields.includes(name)
            ? "border-red-500 focus:ring-2 focus:ring-red-200"
            : "border-gray-300 focus:ring-2 focus:ring-blue-200"
        }
      `}
    />
  </div>
))}

          <div className="rounded-lg bg-gray-100 p-4">
            <p className="font-semibold">Payment Method</p>
            <p>Cash on Delivery (COD)</p>
          </div>

          {error && (
            <p role="alert" className="text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={placingOrder}
            className="w-full cursor-pointer rounded-lg bg-green-600 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
          >
            {placingOrder ? "Placing Order..." : "Place Order"}
          </button>
        </form>

        <div className="h-fit rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold">
            Order Summary
          </h2>

          {cart.map((item) => (
            <div
              key={item.id}
              className="flex justify-between gap-3 border-b py-3"
            >
              <div>
                <p className="font-medium">{item.name}</p>
                <p className="text-sm text-gray-600">
                  Quantity: {item.quantity}
                </p>
              </div>

              <p>
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </p>
            </div>
          ))}

          <p className="mt-5 text-2xl font-bold">
            Total: ₹{totalPrice.toLocaleString("en-IN")}
          </p>
        </div>
      </div>
    </section>
  );
}
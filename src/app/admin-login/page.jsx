"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      router.replace("/admin");
      router.refresh();
    } catch (error) {
      setError(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center
                     justify-center bg-gray-100 p-4">

      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white p-8
                   rounded-2xl shadow-lg space-y-5"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold">
            Admin Login
          </h1>

          <p className="text-gray-500 mt-2">
            Mini ShopSphere Admin Panel
          </p>
        </div>

        {error && (
          <p className="bg-red-100 text-red-700 p-3 rounded-lg">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="email" className="block mb-2">
            Email
          </label>

          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block mb-2">
            Password
          </label>

          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg p-3"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3
                     rounded-lg hover:bg-blue-700
                     disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <Link
          href="/"
          className="block text-center text-gray-500"
        >
          Back to Store
        </Link>
      </form>
    </main>
  );
}
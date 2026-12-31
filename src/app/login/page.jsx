"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/src/context/AuthContext";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const { fetchUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Login failed");
      }

      await fetchUser();

      if (data.user.role === "admin") {
        router.replace("/admin");
      } else {
        router.replace("/");
      }

      router.refresh();
    } catch (error) {
      setError(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="
      min-h-screen flex items-center justify-center p-4
      bg-gray-100 dark:bg-slate-950
      text-gray-900 dark:text-gray-100
      transition-colors duration-300
    ">
      <form
        onSubmit={handleLogin}
        className="
          w-full max-w-md rounded-xl shadow p-8 space-y-4
          bg-white dark:bg-slate-900
          border border-gray-200 dark:border-slate-700
        "
      >
        <h1 className="text-3xl font-bold">
          Login Page
        </h1>

        {error && (
          <p className="text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <input
          type="email"
          placeholder="Email"
          aria-label="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="
            w-full rounded-lg p-3 border outline-none
            bg-white dark:bg-slate-800
            text-gray-900 dark:text-gray-100
            border-gray-300 dark:border-slate-600
            placeholder:text-gray-400
            focus:ring-2 focus:ring-blue-500
          "
          required
        />

        <input
          type="password"
          placeholder="Password"
          aria-label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="
            w-full rounded-lg p-3 border outline-none
            bg-white dark:bg-slate-800
            text-gray-900 dark:text-gray-100
            border-gray-300 dark:border-slate-600
            placeholder:text-gray-400
            focus:ring-2 focus:ring-blue-500
          "
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="
            w-full bg-blue-600 text-white p-3 rounded-lg
            hover:bg-blue-700 transition-colors
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-center text-gray-600 dark:text-gray-300">
          New customer?{" "}
          <Link
            href="/register"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Register
          </Link>
        </p>
      </form>
    </main>
  );
}
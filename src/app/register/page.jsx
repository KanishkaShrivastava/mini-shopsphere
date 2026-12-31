"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const name = form.name.trim();
    const email = form.email.trim();
    const password = form.password;

    if (!name) {
      alert("Please enter your name.");
      return;
    }

    if (!/^[A-Za-z ]{2,}$/.test(name)) {
      alert("Name must contain at least 2 letters and only alphabets.");
      return;
    }

    if (!email) {
      alert("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    if (!password) {
      alert("Please enter your password.");
      return;
    }

    if (password.length < 8) {
      alert("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      alert("Registration successful!");
      router.push("/login");
    } catch (err) {
      setError(err.message);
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
        noValidate
        onSubmit={handleSubmit}
        className="
          w-full max-w-md rounded-xl shadow p-8 space-y-4
          bg-white dark:bg-slate-900
          border border-gray-200 dark:border-slate-700
        "
      >
        <h1 className="text-3xl font-bold">
          Create Account
        </h1>

        {error && (
          <p className="text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        {["name", "email", "password"].map((field) => (
          <div key={field}>
            <label
              className="block capitalize mb-1"
              htmlFor={field}
            >
              {field}
            </label>

            <input
              id={field}
              type={
                field === "password"
                  ? "password"
                  : field === "email"
                  ? "email"
                  : "text"
              }
              value={form[field]}
              onChange={(e) =>
                setForm({ ...form, [field]: e.target.value })
              }
              minLength={field === "password" ? 8 : undefined}
              className="
                w-full rounded-lg p-3 border outline-none
                bg-white dark:bg-slate-800
                text-gray-900 dark:text-gray-100
                border-gray-300 dark:border-slate-600
                focus:ring-2 focus:ring-blue-500
                transition-colors
              "
            />
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="
            w-full bg-blue-600 text-white p-3 rounded-lg
            hover:bg-blue-700 transition-colors
            disabled:opacity-50 disabled:cursor-not-allowed
          "
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="text-center text-gray-600 dark:text-gray-300">
          Already registered?{" "}
          <Link
            href="/login"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </main>
  );
}
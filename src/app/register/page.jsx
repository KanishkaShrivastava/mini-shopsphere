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
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      router.push("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-xl shadow p-8 space-y-4"
      >
        <h1 className="text-3xl font-bold">Create Account</h1>

        {error && <p className="text-red-600">{error}</p>}

        {["name", "email", "password"].map((field) => (
          <div key={field}>
            <label className="block capitalize mb-1" htmlFor={field}>
              {field}
            </label>

            <input
              id={field}
              type={field === "password" ? "password" :
                field === "email" ? "email" : "text"}
              value={form[field]}
              onChange={(e) =>
                setForm({ ...form, [field]: e.target.value })
              }
              minLength={field === "password" ? 8 : undefined}
              className="w-full border rounded-lg p-3"
              required
            />
          </div>
        ))}

        <button
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-lg"
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="text-center">
          Already registered?{" "}
          <Link href="/login" className="text-blue-600">
            Login
          </Link>
        </p>
      </form>
    </main>
  );
}
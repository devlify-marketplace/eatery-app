// src/app/auth/login/page.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import toast from "react-hot-toast";
import { ChefHat } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
      toast.error("Invalid email or password");
    } else {
      toast.success("Welcome back! 👋");
      router.push(redirect);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-orange-50">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-gray-100 p-8 animate-fade-in">
        <div className="flex items-center gap-2 font-display font-bold text-xl text-orange-700 mb-8">
          <ChefHat className="w-6 h-6" />
          Bites & Sips
        </div>
        <h1 className="font-display text-2xl font-bold mb-1">Sign in</h1>
        <p className="text-gray-400 text-sm mb-6">Welcome back! Enter your details below.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email" required placeholder="Email address"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
          <input
            type="password" required placeholder="Password"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
          <button
            type="submit" disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold py-3.5 rounded-2xl transition-all"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/auth/register" className="text-orange-600 font-semibold hover:underline">Sign up</Link>
        </p>

        <div className="mt-4 p-3 bg-orange-50 rounded-xl text-xs text-gray-500">
          <strong>Demo:</strong> admin@eatery.com / admin123
        </div>
      </div>
    </main>
  );
}

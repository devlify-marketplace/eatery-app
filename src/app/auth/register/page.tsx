// src/app/auth/register/page.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import toast from "react-hot-toast";
import { ChefHat } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      await signIn("credentials", { email: form.email, password: form.password, redirect: false });
      toast.success("Account created! Welcome 🎉");
      router.push("/menu");
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6 bg-orange-50">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-gray-100 p-8 animate-fade-in">
        <div className="flex items-center gap-2 font-display font-bold text-xl text-orange-700 mb-8">
          <ChefHat className="w-6 h-6" />
          Bites & Sips
        </div>
        <h1 className="font-display text-2xl font-bold mb-1">Create account</h1>
        <p className="text-gray-400 text-sm mb-6">Join us and start ordering in seconds.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" required placeholder="Full name"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
          <input type="email" required placeholder="Email address"
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
          <input type="tel" placeholder="Phone number (optional)"
            value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
          <input type="password" required minLength={6} placeholder="Password (min 6 chars)"
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
          <button type="submit" disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold py-3.5 rounded-2xl transition-all">
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-orange-600 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </main>
  );
}

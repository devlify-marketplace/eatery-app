// src/components/layout/Navbar.tsx
"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { ShoppingCart, User, Menu, X, ChefHat } from "lucide-react";
import { useState } from "react";
import { useCartStore } from "@/store/cart";

export function Navbar() {
  const { data: session } = useSession();
  const itemCount = useCartStore((s) => s.itemCount());
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = (session?.user as any)?.role === "ADMIN" || (session?.user as any)?.role === "STAFF";

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
      <nav className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-display font-bold text-xl text-orange-700">
          <ChefHat className="w-6 h-6" />
          Bites & Sips
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/menu" className="text-gray-600 hover:text-orange-600 transition-colors">Menu</Link>
          <Link href="/orders" className="text-gray-600 hover:text-orange-600 transition-colors">My orders</Link>
          {isAdmin && (
            <Link href="/admin" className="text-orange-600 font-semibold">Admin ↗</Link>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link href="/cart" className="relative p-2 hover:bg-orange-50 rounded-xl transition-colors">
            <ShoppingCart className="w-5 h-5 text-gray-700" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Link>

          {session ? (
            <div className="flex items-center gap-2">
              <Link href="/orders" className="hidden md:flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-orange-600 transition-colors">
                <User className="w-4 h-4" />
                {session.user?.name?.split(" ")[0]}
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="hidden md:block text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link href="/auth/login" className="hidden md:block bg-orange-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange-600 transition-colors">
              Sign in
            </Link>
          )}

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 hover:bg-gray-100 rounded-xl"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-6 py-4 flex flex-col gap-4">
          <Link href="/menu" onClick={() => setMobileOpen(false)} className="font-medium text-gray-700">Menu</Link>
          <Link href="/orders" onClick={() => setMobileOpen(false)} className="font-medium text-gray-700">My orders</Link>
          {isAdmin && <Link href="/admin" onClick={() => setMobileOpen(false)} className="font-semibold text-orange-600">Admin dashboard</Link>}
          {!session && (
            <Link href="/auth/login" onClick={() => setMobileOpen(false)} className="bg-orange-500 text-white px-4 py-2.5 rounded-xl font-semibold text-center">
              Sign in
            </Link>
          )}
          {session && (
            <button onClick={() => signOut({ callbackUrl: "/" })} className="text-red-500 font-medium text-left">
              Sign out
            </button>
          )}
        </div>
      )}
    </header>
  );
}

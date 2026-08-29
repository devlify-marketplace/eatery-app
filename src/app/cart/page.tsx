// src/app/cart/page.tsx
"use client";
import Link from "next/link";
import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, updateQuantity, removeItem, subtotal } = useCartStore();
  const DELIVERY_FEE = 500;
  const total = subtotal() + DELIVERY_FEE;

  if (items.length === 0) {
    return (
      <main className="max-w-lg mx-auto px-6 py-24 text-center">
        <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold mb-2">Your cart is empty</h1>
        <p className="text-gray-400 mb-8">Add some delicious items from our menu.</p>
        <Link href="/menu" className="bg-orange-500 text-white px-8 py-3 rounded-2xl font-semibold inline-block hover:bg-orange-600 transition-colors">
          Browse menu
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-lg mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold mb-8">Your cart</h1>

      <div className="space-y-3 mb-8">
        {items.map(({ menuItem, quantity }) => (
          <div key={menuItem.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex gap-4 items-center">
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-orange-50 flex-shrink-0">
              {menuItem.image ? (
                <Image src={menuItem.image} alt={menuItem.name} width={64} height={64} className="object-cover w-full h-full" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">
                  {menuItem.category === "DRINKS" ? "🥤" : menuItem.category === "SNACKS" ? "🥟" : "🍛"}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm truncate">{menuItem.name}</h3>
              <p className="text-orange-600 font-bold">{formatPrice(menuItem.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => updateQuantity(menuItem.id, quantity - 1)} className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-bold text-sm w-6 text-center">{quantity}</span>
              <button onClick={() => updateQuantity(menuItem.id, quantity + 1)} className="w-8 h-8 rounded-xl bg-orange-100 hover:bg-orange-200 flex items-center justify-center transition-colors">
                <Plus className="w-3 h-3 text-orange-600" />
              </button>
              <button onClick={() => removeItem(menuItem.id)} className="w-8 h-8 rounded-xl bg-red-50 hover:bg-red-100 flex items-center justify-center transition-colors ml-1">
                <Trash2 className="w-3 h-3 text-red-500" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Subtotal</span><span>{formatPrice(subtotal())}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-600 mb-4">
          <span>Delivery fee</span><span>{formatPrice(DELIVERY_FEE)}</span>
        </div>
        <div className="flex justify-between font-bold text-lg border-t border-gray-100 pt-4">
          <span>Total</span><span className="text-orange-600">{formatPrice(total)}</span>
        </div>
      </div>

      <Link
        href="/checkout"
        className="block w-full bg-orange-500 hover:bg-orange-600 text-white text-center font-bold py-4 rounded-2xl text-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
      >
        Proceed to checkout →
      </Link>
    </main>
  );
}

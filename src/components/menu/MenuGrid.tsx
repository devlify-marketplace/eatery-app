// src/components/menu/MenuGrid.tsx
"use client";
import Image from "next/image";
import { useState } from "react";
import { Plus, Clock } from "lucide-react";
import toast from "react-hot-toast";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import type { MenuItem } from "@/types";

const CATEGORIES = [
  { value: "", label: "All" },
  { value: "EATERY", label: "🍛 Eatery" },
  { value: "SNACKS", label: "🥟 Snacks" },
  { value: "DRINKS", label: "🥤 Drinks" },
];

export function MenuGrid({
  items,
  activeCategory,
}: {
  items: MenuItem[];
  activeCategory?: string;
}) {
  const [selected, setSelected] = useState(activeCategory ?? "");
  const addItem = useCartStore((s) => s.addItem);

  const filtered = selected
    ? items.filter((i) => i.category === selected)
    : items;

  function handleAdd(item: MenuItem) {
    addItem(item);
    toast.success(`${item.name} added to cart!`);
  }

  return (
    <div>
      {/* Filter pills */}
      <div className="flex gap-2 mb-8 flex-wrap">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelected(cat.value)}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
              selected === cat.value
                ? "bg-orange-500 text-white shadow-md scale-105"
                : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all group animate-fade-in"
          >
            <div className="h-48 bg-orange-50 relative overflow-hidden">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl">
                  {item.category === "DRINKS" ? "🥤" : item.category === "SNACKS" ? "🥟" : "🍛"}
                </div>
              )}
              {item.isFeatured && (
                <span className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                  Featured
                </span>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="font-display font-bold text-lg leading-tight">{item.name}</h3>
              </div>
              <p className="text-gray-400 text-sm mb-3 line-clamp-2">{item.description}</p>
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-xs text-gray-400">{item.prepTime} min</span>
                {item.tags.slice(0, 2).map((tag) => (
                  <span key={tag} className="text-xs bg-orange-50 text-orange-600 px-2 py-0.5 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-orange-600 text-xl">{formatPrice(item.price)}</span>
                <button
                  onClick={() => handleAdd(item)}
                  className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 active:scale-95 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4">🍽️</div>
          <p className="font-display text-xl font-bold text-gray-300">Nothing here yet</p>
        </div>
      )}
    </div>
  );
}

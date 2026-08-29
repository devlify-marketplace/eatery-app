// src/components/menu/MenuClient.tsx
"use client";
import { useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { Plus, Clock, Search } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { formatPrice, cn } from "@/lib/utils";
import type { MenuItem } from "@/types";

type Category = "ALL" | "EATERY" | "SNACKS" | "DRINKS";

const CATEGORIES: { label: string; value: Category; emoji: string }[] = [
  { label: "All", value: "ALL", emoji: "🍽️" },
  { label: "Eatery", value: "EATERY", emoji: "🍛" },
  { label: "Snacks", value: "SNACKS", emoji: "🥟" },
  { label: "Drinks", value: "DRINKS", emoji: "🥤" },
];

export function MenuClient({ items }: { items: MenuItem[] }) {
  const [activeCategory, setActiveCategory] = useState<Category>("ALL");
  const [search, setSearch] = useState("");
  const addItem = useCartStore((s) => s.addItem);

  const filtered = items.filter((item) => {
    const matchCat = activeCategory === "ALL" || item.category === activeCategory;
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  function handleAdd(item: MenuItem) {
    addItem(item);
    toast.success(`${item.name} added to cart!`, { duration: 1500 });
  }

  return (
    <div>
      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search menu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-300 text-sm"
        />
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setActiveCategory(cat.value)}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all",
              activeCategory === cat.value
                ? "bg-orange-500 text-white shadow-sm"
                : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300"
            )}
          >
            <span>{cat.emoji}</span>
            {cat.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-4">🍽️</div>
          <p className="text-lg font-medium">No items found</p>
          <p className="text-sm">Try a different search or category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all group animate-fade-in"
            >
              {/* Image */}
              <div className="relative h-44 bg-orange-50 overflow-hidden">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-5xl">
                    {item.category === "DRINKS" ? "🥤" : item.category === "SNACKS" ? "🥟" : "🍛"}
                  </div>
                )}
                {item.isFeatured && (
                  <span className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                    ⭐ Featured
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                {/* Tags */}
                {item.tags.length > 0 && (
                  <div className="flex gap-1.5 mb-2 flex-wrap">
                    {item.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="text-xs bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-medium capitalize">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <h3 className="font-display font-bold text-base mb-1 line-clamp-1">{item.name}</h3>
                <p className="text-gray-400 text-xs mb-3 line-clamp-2 leading-relaxed">{item.description}</p>

                <div className="flex items-center text-xs text-gray-400 gap-1 mb-3">
                  <Clock className="w-3 h-3" />
                  <span>{item.prepTime} min</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-bold text-orange-600 text-lg">{formatPrice(item.price)}</span>
                  <button
                    onClick={() => handleAdd(item)}
                    className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

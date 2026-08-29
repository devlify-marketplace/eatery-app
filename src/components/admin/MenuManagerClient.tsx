// src/components/admin/MenuManagerClient.tsx
"use client";

import { useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { Plus, Pencil, Trash2, Eye, EyeOff, Star } from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";

type Category = "EATERY" | "SNACKS" | "DRINKS";

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: Category;
  tags: string[];
  isAvailable: boolean;
  isFeatured: boolean;
  prepTime: number;
}

const EMPTY_FORM: Omit<MenuItem, "id"> = {
  name: "", description: "", price: 0, image: "",
  category: "EATERY", tags: [], isAvailable: true, isFeatured: false, prepTime: 15,
};

const CATEGORY_LABELS: Record<Category, string> = {
  EATERY: "🍛 Eatery", SNACKS: "🥟 Snacks", DRINKS: "🥤 Drinks",
};

export function MenuManagerClient({ initialItems }: { initialItems: MenuItem[] }) {
  const [items, setItems]             = useState<MenuItem[]>(initialItems);
  const [activeCategory, setActiveCategory] = useState<Category | "ALL">("ALL");
  const [showForm, setShowForm]       = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [form, setForm]               = useState<Omit<MenuItem, "id">>(EMPTY_FORM);
  const [tagInput, setTagInput]       = useState("");
  const [saving, setSaving]           = useState(false);
  const [deletingId, setDeletingId]   = useState<string | null>(null);

  const filtered = items.filter((i) => activeCategory === "ALL" || i.category === activeCategory);

  function openCreate() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setTagInput("");
    setShowForm(true);
  }

  function openEdit(item: MenuItem) {
    setEditingItem(item);
    setForm({ name: item.name, description: item.description, price: item.price,
      image: item.image || "", category: item.category, tags: item.tags,
      isAvailable: item.isAvailable, isFeatured: item.isFeatured, prepTime: item.prepTime });
    setTagInput("");
    setShowForm(true);
  }

  function addTag() {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !form.tags.includes(tag)) {
      setForm({ ...form, tags: [...form.tags, tag] });
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    setForm({ ...form, tags: form.tags.filter((t) => t !== tag) });
  }

  async function handleSave() {
    if (!form.name || !form.description || form.price <= 0) {
      toast.error("Fill in name, description and price");
      return;
    }
    setSaving(true);
    try {
      const url    = editingItem ? `/api/menu/${editingItem.id}` : "/api/menu";
      const method = editingItem ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      if (editingItem) {
        setItems((prev) => prev.map((i) => (i.id === editingItem.id ? data : i)));
        toast.success("Item updated");
      } else {
        setItems((prev) => [data, ...prev]);
        toast.success("Item added");
      }
      setShowForm(false);
    } catch (err: any) {
      toast.error(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(item: MenuItem) {
    try {
      const res = await fetch(`/api/menu/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setItems((prev) => prev.map((i) => (i.id === item.id ? data : i)));
      toast.success(`${item.name} ${data.isAvailable ? "enabled" : "hidden"}`);
    } catch {
      toast.error("Update failed");
    }
  }

  async function toggleFeatured(item: MenuItem) {
    try {
      const res = await fetch(`/api/menu/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !item.isFeatured }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setItems((prev) => prev.map((i) => (i.id === item.id ? data : i)));
    } catch {
      toast.error("Update failed");
    }
  }

  async function handleDelete(item: MenuItem) {
    if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    setDeletingId(item.id);
    try {
      const res = await fetch(`/api/menu/${item.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      toast.success(`${item.name} deleted`);
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      {/* Controls */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="flex gap-2 flex-1 flex-wrap">
          {(["ALL", "EATERY", "SNACKS", "DRINKS"] as const).map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={cn("px-4 py-2 rounded-xl text-sm font-semibold transition-all",
                activeCategory === cat
                  ? "bg-orange-500 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-orange-300")}>
              {cat === "ALL" ? "All" : CATEGORY_LABELS[cat as Category]}
            </button>
          ))}
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all">
          <Plus className="w-4 h-4" /> Add item
        </button>
      </div>

      {/* Add/Edit form */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-orange-200 p-6 mb-6 animate-slide-up">
          <h2 className="font-display font-bold text-lg mb-5">
            {editingItem ? "Edit item" : "Add new item"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 mb-1">Name *</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Jollof Rice + Chicken"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 mb-1">Description *</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the dish..." rows={2}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Price (₦) *</label>
              <input type="number" min="0" value={form.price || ""}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                placeholder="2500"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Prep time (min)</label>
              <input type="number" min="1" value={form.prepTime}
                onChange={(e) => setForm({ ...form, prepTime: Number(e.target.value) })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 bg-white">
                <option value="EATERY">🍛 Eatery</option>
                <option value="SNACKS">🥟 Snacks</option>
                <option value="DRINKS">🥤 Drinks</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1">Image URL (Cloudinary)</label>
              <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://res.cloudinary.com/..."
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 mb-1">Tags</label>
              <div className="flex gap-2 mb-2 flex-wrap">
                {form.tags.map((tag) => (
                  <span key={tag} className="bg-orange-50 text-orange-700 text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-red-500 leading-none">×</button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                  placeholder='e.g. "spicy" then press Enter'
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
                <button onClick={addTag} className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors">
                  Add
                </button>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  className="rounded" />
                Available
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-sm">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="rounded" />
                Featured on homepage
              </label>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={handleSave} disabled={saving}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all">
              {saving ? "Saving..." : editingItem ? "Save changes" : "Add item"}
            </button>
            <button onClick={() => setShowForm(false)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Items grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p>No items in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div key={item.id}
              className={cn("bg-white rounded-2xl border p-4 transition-all",
                !item.isAvailable ? "opacity-60 border-gray-200" : "border-gray-100 hover:shadow-sm")}>
              {/* Image / emoji */}
              <div className="h-32 rounded-xl overflow-hidden bg-orange-50 mb-3 relative">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl">
                    {item.category === "DRINKS" ? "🥤" : item.category === "SNACKS" ? "🥟" : "🍛"}
                  </div>
                )}
                {!item.isAvailable && (
                  <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                    <span className="text-xs font-bold text-gray-500 bg-white px-2 py-1 rounded-full">Hidden</span>
                  </div>
                )}
              </div>

              <div className="flex items-start justify-between mb-1">
                <h3 className="font-semibold text-sm leading-tight flex-1 mr-2">{item.name}</h3>
                {item.isFeatured && <Star className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0 fill-yellow-400 mt-0.5" />}
              </div>

              <p className="text-xs text-gray-400 mb-2 line-clamp-2">{item.description}</p>

              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-orange-600">{formatPrice(item.price)}</span>
                <span className="text-xs text-gray-400">{item.prepTime} min</span>
              </div>

              {/* Tag chips */}
              {item.tags.length > 0 && (
                <div className="flex gap-1 flex-wrap mb-3">
                  {item.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="text-xs bg-gray-50 text-gray-500 px-2 py-0.5 rounded-full capitalize">{tag}</span>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2 border-t border-gray-50 pt-3">
                <button onClick={() => openEdit(item)} title="Edit"
                  className="flex-1 flex items-center justify-center gap-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 py-2 rounded-xl text-xs font-semibold transition-colors">
                  <Pencil className="w-3 h-3" /> Edit
                </button>
                <button onClick={() => toggleAvailability(item)} title={item.isAvailable ? "Hide" : "Show"}
                  className="flex items-center justify-center p-2 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl transition-colors">
                  {item.isAvailable ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button onClick={() => toggleFeatured(item)} title={item.isFeatured ? "Unfeature" : "Feature"}
                  className={cn("flex items-center justify-center p-2 rounded-xl transition-colors",
                    item.isFeatured ? "bg-yellow-50 text-yellow-600 hover:bg-yellow-100" : "bg-gray-50 hover:bg-gray-100 text-gray-400")}>
                  <Star className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(item)} disabled={deletingId === item.id} title="Delete"
                  className="flex items-center justify-center p-2 bg-red-50 hover:bg-red-100 text-red-400 rounded-xl transition-colors disabled:opacity-50">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

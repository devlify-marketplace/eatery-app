// src/app/page.tsx
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";

async function getFeaturedItems() {
  return db.menuItem.findMany({
    where: { isFeatured: true, isAvailable: true },
    take: 6,
  });
}

export default async function HomePage() {
  const featured = await getFeaturedItems();

  return (
    <main>
      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="relative bg-orange-950 text-white overflow-hidden min-h-[70vh] flex items-center">
        <div className="absolute inset-0 bg-[url('/hero-bg.jpg')] bg-cover bg-center opacity-25" />
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-24">
          <span className="inline-block bg-brand-500 text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-6 animate-fade-in">
            🍽️ Open now · Delivery in 30–45 min
          </span>
          <h1 className="font-display text-5xl md:text-7xl font-extrabold leading-tight mb-6 animate-slide-up">
            Real food,
            <br />
            <span className="text-brand-400">real fast.</span>
          </h1>
          <p className="text-white/70 text-xl mb-8 max-w-xl animate-slide-up">
            Eatery plates, snacks & chilled drinks delivered to your door.
            Order in seconds.
          </p>
          <div className="flex gap-4 flex-wrap animate-slide-up">
            <Link
              href="/menu"
              className="bg-brand-500 hover:bg-brand-600 text-white font-semibold px-8 py-4 rounded-2xl text-lg transition-all hover:scale-105 active:scale-95"
            >
              Order now
            </Link>
            <Link
              href="/menu"
              className="bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-2xl text-lg border border-white/20 transition-all backdrop-blur-sm"
            >
              View menu
            </Link>
          </div>
        </div>
      </section>

      {/* ── Categories ────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="font-display text-3xl font-bold mb-8">Browse by category</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Eatery", emoji: "🍛", href: "/menu?category=EATERY", color: "bg-orange-50 hover:bg-orange-100 border-orange-200" },
            { label: "Snacks", emoji: "🥟", href: "/menu?category=SNACKS", color: "bg-yellow-50 hover:bg-yellow-100 border-yellow-200" },
            { label: "Drinks", emoji: "🥤", href: "/menu?category=DRINKS", color: "bg-green-50 hover:bg-green-100 border-green-200" },
          ].map((cat) => (
            <Link
              key={cat.label}
              href={cat.href}
              className={`${cat.color} border rounded-2xl p-6 text-center transition-all hover:scale-105 active:scale-95`}
            >
              <div className="text-4xl mb-2">{cat.emoji}</div>
              <div className="font-display font-bold text-lg">{cat.label}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Featured Items ────────────────────────────────────── */}
      {featured.length > 0 && (
        <section className="max-w-5xl mx-auto px-6 pb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-3xl font-bold">Featured</h2>
            <Link href="/menu" className="text-brand-600 font-semibold hover:underline">
              See all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="h-44 bg-orange-50 relative overflow-hidden">
                  {item.image ? (
                    <Image src={item.image} alt={item.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">
                      {item.category === "DRINKS" ? "🥤" : item.category === "SNACKS" ? "🥟" : "🍛"}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-display font-bold text-lg mb-1">{item.name}</h3>
                  <p className="text-gray-500 text-sm mb-3 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-brand-600 text-lg">{formatPrice(item.price)}</span>
                    <Link
                      href={`/menu?item=${item.id}`}
                      className="bg-brand-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-brand-600 transition-colors"
                    >
                      Add to cart
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

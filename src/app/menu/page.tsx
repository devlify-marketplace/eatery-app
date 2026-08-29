// src/app/menu/page.tsx
import { db } from "@/lib/db";
import { MenuClient } from "@/components/menu/MenuClient";

export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const items = await db.menuItem.findMany({
    where: { isAvailable: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display text-4xl font-bold mb-2">Our Menu</h1>
      <p className="text-gray-500 mb-8">Fresh food, snacks & drinks — order in seconds.</p>
      <MenuClient items={items} />
    </main>
  );
}

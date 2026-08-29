// src/app/admin/menu/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { MenuManagerClient } from "@/components/admin/MenuManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (!session || !["ADMIN", "STAFF"].includes(role)) redirect("/");

  const items = await db.menuItem.findMany({
    orderBy: [{ category: "asc" }, { createdAt: "desc" }],
  });

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">Menu management</h1>
          <p className="text-gray-400 text-sm mt-1">{items.length} items total</p>
        </div>
      </div>
      <MenuManagerClient initialItems={items as any} />
    </main>
  );
}

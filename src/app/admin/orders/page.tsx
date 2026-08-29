// src/app/admin/orders/page.tsx
// Live orders queue — admin can update status per order

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";
import { AdminOrderCard } from "@/components/admin/AdminOrderCard";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (!session || !["ADMIN", "STAFF"].includes(role)) redirect("/");

  const [activeOrders, pastOrders] = await Promise.all([
    db.order.findMany({
      where: { status: { in: ["PENDING", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY"] } },
      include: {
        items: { include: { menuItem: { select: { name: true } } } },
        user: { select: { name: true, phone: true } },
        address: true,
      },
      orderBy: { createdAt: "asc" }, // oldest first — FIFO
    }),
    db.order.findMany({
      where: { status: { in: ["DELIVERED", "CANCELLED"] } },
      include: {
        items: { include: { menuItem: { select: { name: true } } } },
        user: { select: { name: true, phone: true } },
        address: true,
      },
      orderBy: { updatedAt: "desc" },
      take: 30,
    }),
  ]);

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">Orders queue</h1>
          <p className="text-gray-400 text-sm mt-1">
            {activeOrders.length} active order{activeOrders.length !== 1 ? "s" : ""}
          </p>
        </div>
        <a href="/admin/orders" className="text-sm text-orange-600 hover:underline font-semibold">
          ↻ Refresh
        </a>
      </div>

      {/* Active orders */}
      {activeOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center mb-8">
          <div className="text-4xl mb-3">✅</div>
          <p className="font-semibold text-gray-500">No active orders right now</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {activeOrders.map((order) => (
            <AdminOrderCard key={order.id} order={order as any} />
          ))}
        </div>
      )}

      {/* Past orders */}
      {pastOrders.length > 0 && (
        <>
          <h2 className="font-display text-xl font-bold mb-4 text-gray-500">Recent history</h2>
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-50">
              {pastOrders.map((order) => (
                <div key={order.id} className="px-5 py-4 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-semibold">{order.user.name}</span>
                    <span className="text-gray-400 ml-2">#{order.id.slice(-6).toUpperCase()}</span>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.updatedAt)}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      order.status === "DELIVERED" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                    }`}>
                      {order.status}
                    </span>
                    <p className="text-orange-600 font-bold text-sm mt-1">{formatPrice(order.total)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </main>
  );
}

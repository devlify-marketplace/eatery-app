// src/app/orders/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import { formatPrice, formatDate, getOrderStatusColor, getOrderStatusLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login?redirect=/orders");

  const userId = (session.user as any).id;
  const orders = await db.order.findMany({
    where: { userId },
    include: { items: { include: { menuItem: { select: { name: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="max-w-xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold mb-2">My orders</h1>
      <p className="text-gray-400 text-sm mb-8">Track your current and past orders.</p>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🛍️</div>
          <p className="font-semibold text-gray-500 mb-2">No orders yet</p>
          <p className="text-gray-400 text-sm mb-6">Your order history will appear here.</p>
          <Link href="/menu" className="bg-orange-500 text-white px-6 py-3 rounded-2xl font-semibold inline-block hover:bg-orange-600 transition-colors">
            Order now
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order.id} href={`/orders/${order.id}`}
              className="block bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md hover:border-orange-100 transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-sm">Order #{order.id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getOrderStatusColor(order.status)}`}>
                  {getOrderStatusLabel(order.status)}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-3 line-clamp-1">
                {order.items.map((i) => `${i.menuItem.name} ×${i.quantity}`).join(", ")}
              </p>
              <div className="flex items-center justify-between">
                <span className="font-bold text-orange-600">{formatPrice(order.total)}</span>
                <span className="text-xs text-orange-500 font-semibold group-hover:underline">View details →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

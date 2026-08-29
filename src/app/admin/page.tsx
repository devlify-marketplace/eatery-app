// src/app/admin/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import Link from "next/link";
import { ShoppingBag, TrendingUp, Clock, DollarSign } from "lucide-react";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (!session || !["ADMIN", "STAFF"].includes(role)) redirect("/");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [totalOrders, totalRevenue, pendingOrders, todayOrders, recentOrders] =
    await Promise.all([
      db.order.count(),
      db.order.aggregate({ _sum: { total: true }, where: { paymentStatus: "PAID" } }),
      db.order.count({ where: { status: { in: ["PENDING", "CONFIRMED", "PREPARING"] } } }),
      db.order.count({ where: { createdAt: { gte: today } } }),
      db.order.findMany({
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { name: true } },
          items: { include: { menuItem: { select: { name: true } } } },
        },
      }),
    ]);

  const stats = [
    { label: "Total orders", value: totalOrders, icon: ShoppingBag, color: "text-blue-600 bg-blue-50" },
    { label: "Revenue", value: formatPrice(totalRevenue._sum.total ?? 0), icon: DollarSign, color: "text-green-600 bg-green-50" },
    { label: "Pending now", value: pendingOrders, icon: Clock, color: "text-orange-600 bg-orange-50" },
    { label: "Today", value: todayOrders, icon: TrendingUp, color: "text-purple-600 bg-purple-50" },
  ];

  const statusColors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    PREPARING: "bg-orange-100 text-orange-800",
    READY: "bg-green-100 text-green-800",
    DELIVERED: "bg-emerald-100 text-emerald-800",
    CANCELLED: "bg-red-100 text-red-800",
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">Admin dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Welcome back, {session.user?.name}</p>
        </div>
        <Link href="/admin/menu" className="bg-orange-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-orange-600 transition-colors">
          Manage menu
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="font-display font-bold text-2xl">{stat.value}</div>
            <div className="text-gray-400 text-sm">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-display font-bold text-lg">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm text-orange-600 font-semibold hover:underline">View all</Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recentOrders.map((order) => (
            <div key={order.id} className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">{order.user.name}</p>
                <p className="text-gray-400 text-xs">
                  {order.items.map((i) => `${i.menuItem.name} ×${i.quantity}`).join(", ")}
                </p>
              </div>
              <div className="text-right">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColors[order.status] ?? "bg-gray-100 text-gray-600"}`}>
                  {order.status}
                </span>
                <p className="text-sm font-bold text-orange-600 mt-1">{formatPrice(order.total)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

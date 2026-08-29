// src/app/api/analytics/route.ts
// Returns aggregated stats for the admin analytics dashboard.
// All queries run in parallel for speed.

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    if (!session || !["ADMIN", "STAFF"].includes(role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const now   = new Date();
    const today = new Date(now); today.setHours(0, 0, 0, 0);
    const week  = new Date(now); week.setDate(week.getDate() - 7);
    const month = new Date(now); month.setDate(1); month.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      totalRevenue,
      todayOrders,
      todayRevenue,
      weekOrders,
      monthRevenue,
      ordersByStatus,
      topItems,
      revenueByDay,
      categoryBreakdown,
    ] = await Promise.all([
      // Total orders
      db.order.count({ where: { paymentStatus: "PAID" } }),

      // Total revenue
      db.order.aggregate({
        _sum: { total: true },
        where: { paymentStatus: "PAID" },
      }),

      // Today's orders
      db.order.count({
        where: { createdAt: { gte: today }, paymentStatus: "PAID" },
      }),

      // Today's revenue
      db.order.aggregate({
        _sum: { total: true },
        where: { createdAt: { gte: today }, paymentStatus: "PAID" },
      }),

      // Last 7 days orders
      db.order.count({
        where: { createdAt: { gte: week }, paymentStatus: "PAID" },
      }),

      // This month's revenue
      db.order.aggregate({
        _sum: { total: true },
        where: { createdAt: { gte: month }, paymentStatus: "PAID" },
      }),

      // Orders by status (active)
      db.order.groupBy({
        by: ["status"],
        _count: true,
        where: { status: { in: ["PENDING", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY"] } },
      }),

      // Top 5 menu items by quantity sold
      db.orderItem.groupBy({
        by: ["menuItemId"],
        _sum: { quantity: true },
        _count: true,
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
        where: { order: { paymentStatus: "PAID" } },
      }),

      // Revenue per day for last 7 days (raw query for grouping by date)
      db.$queryRaw<{ day: string; revenue: number; orders: number }[]>`
        SELECT
          DATE("createdAt") as day,
          SUM(total)::float as revenue,
          COUNT(*)::int as orders
        FROM orders
        WHERE "paymentStatus" = 'PAID'
          AND "createdAt" >= ${week}
        GROUP BY DATE("createdAt")
        ORDER BY day ASC
      `,

      // Revenue by category
      db.$queryRaw<{ category: string; revenue: number; quantity: number }[]>`
        SELECT
          mi.category,
          SUM(oi.price * oi.quantity)::float as revenue,
          SUM(oi.quantity)::int as quantity
        FROM order_items oi
        JOIN menu_items mi ON oi."menuItemId" = mi.id
        JOIN orders o ON oi."orderId" = o.id
        WHERE o."paymentStatus" = 'PAID'
        GROUP BY mi.category
        ORDER BY revenue DESC
      `,
    ]);

    // Enrich top items with menu item names
    const topItemsWithNames = await Promise.all(
      topItems.map(async (item) => {
        const menuItem = await db.menuItem.findUnique({
          where: { id: item.menuItemId },
          select: { name: true, category: true, price: true },
        });
        return {
          menuItemId: item.menuItemId,
          name: menuItem?.name ?? "Unknown",
          category: menuItem?.category ?? "EATERY",
          price: menuItem?.price ?? 0,
          totalSold: item._sum.quantity ?? 0,
          orderCount: item._count,
        };
      })
    );

    return NextResponse.json({
      summary: {
        totalOrders,
        totalRevenue:  totalRevenue._sum.total  ?? 0,
        todayOrders,
        todayRevenue:  todayRevenue._sum.total  ?? 0,
        weekOrders,
        monthRevenue:  monthRevenue._sum.total  ?? 0,
      },
      ordersByStatus,
      topItems: topItemsWithNames,
      revenueByDay,
      categoryBreakdown,
    });
  } catch (err) {
    console.error("Analytics error:", err);
    return NextResponse.json({ error: "Failed to load analytics" }, { status: 500 });
  }
}

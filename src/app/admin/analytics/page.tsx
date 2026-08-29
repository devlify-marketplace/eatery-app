// src/app/admin/analytics/page.tsx
"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from "recharts";

interface AnalyticsData {
  summary: {
    totalOrders: number;
    totalRevenue: number;
    todayOrders: number;
    todayRevenue: number;
    weekOrders: number;
    monthRevenue: number;
  };
  topItems: { name: string; totalSold: number; category: string }[];
  revenueByDay: { day: string; revenue: number; orders: number }[];
  categoryBreakdown: { category: string; revenue: number; quantity: number }[];
}

const CATEGORY_COLORS: Record<string, string> = {
  EATERY: "#ea580c",
  SNACKS: "#f59e0b",
  DRINKS: "#10b981",
};

const CATEGORY_EMOJI: Record<string, string> = {
  EATERY: "🍛",
  SNACKS: "🥟",
  DRINKS: "🥤",
};

function StatCard({ label, value, sub, color = "text-gray-900" }: {
  label: string; value: string; sub?: string; color?: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <p className="text-xs text-gray-400 font-medium mb-1">{label}</p>
      <p className={`font-display font-bold text-2xl ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData]       = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => { setError("Failed to load analytics"); setLoading(false); });
  }, []);

  if (loading) return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-100 rounded-xl w-48" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-gray-100 rounded-2xl" />)}
        </div>
      </div>
    </main>
  );

  if (error || !data) return (
    <main className="max-w-5xl mx-auto px-6 py-10 text-center text-red-500">{error}</main>
  );

  const { summary, topItems, revenueByDay, categoryBreakdown } = data;

  const dayLabels = revenueByDay.map((d) =>
    new Date(d.day).toLocaleDateString("en-NG", { weekday: "short", day: "numeric" })
  );
  const chartData = revenueByDay.map((d, i) => ({
    day: dayLabels[i],
    revenue: Math.round(d.revenue),
    orders: d.orders,
  }));

  return (
    <main className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold mb-2">Analytics</h1>
      <p className="text-gray-400 text-sm mb-8">Live data from paid orders.</p>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <StatCard label="Total revenue"    value={formatPrice(summary.totalRevenue)}  color="text-orange-600" />
        <StatCard label="Total orders"     value={summary.totalOrders.toString()} />
        <StatCard label="This month"       value={formatPrice(summary.monthRevenue)} sub="revenue" />
        <StatCard label="Today's revenue"  value={formatPrice(summary.todayRevenue)}  color="text-green-600" />
        <StatCard label="Today's orders"   value={summary.todayOrders.toString()} />
        <StatCard label="Last 7 days"      value={summary.weekOrders.toString()} sub="orders" />
      </div>

      {/* Revenue chart */}
      {chartData.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6">
          <h2 className="font-display font-bold text-lg mb-5">Revenue — last 7 days</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(v: number, name: string) =>
                  name === "revenue" ? formatPrice(v) : v
                }
                labelStyle={{ fontSize: 12 }}
                contentStyle={{ borderRadius: 12, border: "1px solid #f3f4f6", fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="revenue" stroke="#ea580c" strokeWidth={2.5}
                dot={{ fill: "#ea580c", r: 4 }} activeDot={{ r: 6 }} name="Revenue (₦)" />
              <Line type="monotone" dataKey="orders" stroke="#94a3b8" strokeWidth={1.5}
                dot={false} name="Orders" yAxisId={0} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Top items */}
        {topItems.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-display font-bold text-lg mb-5">Top selling items</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topItems} layout="vertical" margin={{ left: 8, right: 20 }}>
                <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#4b5563" }}
                  width={110} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #f3f4f6", fontSize: 12 }}
                  formatter={(v: number) => [`${v} sold`, "Qty"]}
                />
                <Bar dataKey="totalSold" fill="#ea580c" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Category breakdown */}
        {categoryBreakdown.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-display font-bold text-lg mb-5">Revenue by category</h2>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={categoryBreakdown} dataKey="revenue" nameKey="category"
                  cx="50%" cy="50%" outerRadius={70} innerRadius={40} paddingAngle={3}>
                  {categoryBreakdown.map((entry, i) => (
                    <Cell key={i} fill={CATEGORY_COLORS[entry.category] ?? "#e5e7eb"} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "1px solid #f3f4f6", fontSize: 12 }}
                  formatter={(v: number, name: string) => [formatPrice(v), name]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 justify-center mt-3">
              {categoryBreakdown.map((cat) => (
                <div key={cat.category} className="flex items-center gap-1.5 text-xs text-gray-600">
                  <span className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: CATEGORY_COLORS[cat.category] ?? "#e5e7eb" }} />
                  {CATEGORY_EMOJI[cat.category]} {cat.category.toLowerCase()}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

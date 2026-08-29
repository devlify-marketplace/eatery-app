// src/components/admin/AdminOrderCard.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { formatPrice, getOrderStatusColor, getOrderStatusLabel } from "@/lib/utils";

type OrderStatus = "PENDING" | "CONFIRMED" | "PREPARING" | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  PENDING:          "CONFIRMED",
  CONFIRMED:        "PREPARING",
  PREPARING:        "READY",
  READY:            "OUT_FOR_DELIVERY",
  OUT_FOR_DELIVERY: "DELIVERED",
};

const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  PENDING:          "Confirm order",
  CONFIRMED:        "Start preparing",
  PREPARING:        "Mark as ready",
  READY:            "Out for delivery",
  OUT_FOR_DELIVERY: "Mark delivered",
};

interface Order {
  id: string;
  status: OrderStatus;
  paymentStatus: string;
  deliveryType: string;
  total: number;
  note?: string;
  createdAt: string;
  user: { name: string; phone?: string };
  address?: { street: string; city: string; state: string };
  items: { quantity: number; menuItem: { name: string } }[];
}

export function AdminOrderCard({ order }: { order: Order }) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [loading, setLoading] = useState(false);

  const nextStatus = NEXT_STATUS[status];
  const isPickup = order.deliveryType === "PICKUP";
  // For pickup, skip OUT_FOR_DELIVERY
  const effectiveNext = isPickup && nextStatus === "OUT_FOR_DELIVERY" ? "DELIVERED" : nextStatus;

  async function updateStatus(newStatus: OrderStatus) {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Update failed");
      setStatus(newStatus);
      toast.success(`Order marked as ${getOrderStatusLabel(newStatus)}`);
      router.refresh();
    } catch {
      toast.error("Failed to update order");
    } finally {
      setLoading(false);
    }
  }

  async function cancelOrder() {
    if (!confirm("Cancel this order?")) return;
    await updateStatus("CANCELLED");
  }

  const urgency = status === "PENDING" ? "border-yellow-300 bg-yellow-50/30" :
                  status === "READY"   ? "border-green-300 bg-green-50/30" : "";

  return (
    <div className={`bg-white rounded-2xl border p-5 transition-all ${urgency || "border-gray-100"}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold text-sm">{order.user.name}</p>
          {order.user.phone && <p className="text-xs text-gray-400">{order.user.phone}</p>}
          <p className="text-xs text-gray-300 mt-0.5">#{order.id.slice(-8).toUpperCase()}</p>
        </div>
        <div className="text-right">
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getOrderStatusColor(status)}`}>
            {getOrderStatusLabel(status)}
          </span>
          <p className="text-xs text-gray-400 mt-1">
            {isPickup ? "🏪 Pickup" : "🛵 Delivery"}
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="space-y-1 mb-3">
        {order.items.map((item, i) => (
          <div key={i} className="flex justify-between text-sm">
            <span className="text-gray-700">{item.menuItem.name}</span>
            <span className="text-gray-400 font-medium">×{item.quantity}</span>
          </div>
        ))}
      </div>

      {/* Note */}
      {order.note && (
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl px-3 py-2 text-xs text-yellow-800 mb-3">
          Note: {order.note}
        </div>
      )}

      {/* Address */}
      {order.address && (
        <p className="text-xs text-gray-400 mb-3">
          📍 {order.address.street}, {order.address.city}
        </p>
      )}

      {/* Payment */}
      <div className="flex items-center justify-between mb-4">
        <span className="font-bold text-orange-600">{formatPrice(order.total)}</span>
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
          order.paymentStatus === "PAID" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
        }`}>
          {order.paymentStatus}
        </span>
      </div>

      {/* Actions */}
      {effectiveNext && (
        <button
          onClick={() => updateStatus(effectiveNext)}
          disabled={loading}
          className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold py-2.5 rounded-xl text-sm transition-all mb-2"
        >
          {loading ? "Updating..." : (isPickup && status === "READY" ? "Mark picked up" : NEXT_LABEL[status])}
        </button>
      )}

      {status !== "CANCELLED" && status !== "DELIVERED" && (
        <button
          onClick={cancelOrder}
          disabled={loading}
          className="w-full text-red-400 hover:text-red-600 text-xs py-1 transition-colors"
        >
          Cancel order
        </button>
      )}
    </div>
  );
}

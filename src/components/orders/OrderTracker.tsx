// src/components/orders/OrderTracker.tsx
// Polls /api/orders/[id]/status every 15 seconds while order is active.
// Shows a visual step-by-step progress bar with animated active state.

"use client";

import { useEffect, useState } from "react";
import { getOrderStatusLabel } from "@/lib/utils";

type OrderStatus =
  | "PENDING" | "CONFIRMED" | "PREPARING"
  | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";

interface Props {
  orderId: string;
  initialStatus: string;
  deliveryType: string;
}

const DELIVERY_STEPS: { status: OrderStatus; label: string; emoji: string; desc: string }[] = [
  { status: "PENDING",          label: "Order placed",   emoji: "📋", desc: "Waiting for confirmation" },
  { status: "CONFIRMED",        label: "Confirmed",      emoji: "✅", desc: "Restaurant accepted your order" },
  { status: "PREPARING",        label: "Preparing",      emoji: "👨‍🍳", desc: "Your food is being prepared" },
  { status: "READY",            label: "Ready",          emoji: "📦", desc: "Order packed and ready" },
  { status: "OUT_FOR_DELIVERY", label: "On the way",     emoji: "🛵", desc: "Rider is heading to you" },
  { status: "DELIVERED",        label: "Delivered",      emoji: "🎉", desc: "Enjoy your meal!" },
];

const PICKUP_STEPS: { status: OrderStatus; label: string; emoji: string; desc: string }[] = [
  { status: "PENDING",   label: "Order placed", emoji: "📋", desc: "Waiting for confirmation" },
  { status: "CONFIRMED", label: "Confirmed",    emoji: "✅", desc: "Come pick up soon" },
  { status: "PREPARING", label: "Preparing",    emoji: "👨‍🍳", desc: "Your food is being prepared" },
  { status: "READY",     label: "Ready!",       emoji: "🏪", desc: "Head over to pick up now" },
  { status: "DELIVERED", label: "Picked up",    emoji: "🎉", desc: "Enjoy your meal!" },
];

const ACTIVE_STATUSES: OrderStatus[] = [
  "PENDING", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY",
];

export function OrderTracker({ orderId, initialStatus, deliveryType }: Props) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus as OrderStatus);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const steps = deliveryType === "PICKUP" ? PICKUP_STEPS : DELIVERY_STEPS;
  const currentIdx = steps.findIndex((s) => s.status === status);
  const isActive = ACTIVE_STATUSES.includes(status);

  // Poll every 15 seconds while order is still active
  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}/status`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.status && data.status !== status) {
          setStatus(data.status);
          setLastUpdated(new Date());
        }
      } catch {
        // Silently fail — stale status is fine
      }
    }, 15_000);

    return () => clearInterval(interval);
  }, [orderId, status, isActive]);

  if (status === "CANCELLED") {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-5 text-center">
        <p className="text-2xl mb-2">❌</p>
        <p className="font-semibold text-red-800">Order cancelled</p>
        <p className="text-red-600 text-sm mt-1">Contact support if you were charged.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-sm">Order status</h3>
        {isActive && (
          <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
            Live tracking
          </span>
        )}
      </div>

      {/* Active step highlight */}
      {currentIdx >= 0 && (
        <div className="bg-orange-50 rounded-xl p-3.5 mb-5 flex items-center gap-3">
          <span className="text-2xl">{steps[currentIdx].emoji}</span>
          <div>
            <p className="font-semibold text-sm text-orange-800">{steps[currentIdx].label}</p>
            <p className="text-xs text-orange-600">{steps[currentIdx].desc}</p>
          </div>
        </div>
      )}

      {/* Step progress */}
      <div className="space-y-2">
        {steps.map((step, idx) => {
          const done    = idx < currentIdx;
          const active  = idx === currentIdx;
          const pending = idx > currentIdx;

          return (
            <div key={step.status} className="flex items-center gap-3">
              {/* Circle */}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all ${
                done    ? "bg-green-500 text-white" :
                active  ? "bg-orange-500 text-white ring-4 ring-orange-100" :
                          "bg-gray-100 text-gray-400"
              }`}>
                {done ? "✓" : idx + 1}
              </div>

              {/* Connector line */}
              <div className="flex-1 flex items-center gap-3">
                <div className={`flex-shrink-0 text-sm font-medium ${
                  active ? "text-orange-700" : done ? "text-gray-700" : "text-gray-300"
                }`}>
                  {step.label}
                </div>
                {active && (
                  <span className="text-xs text-orange-500 font-medium animate-pulse">← now</span>
                )}
              </div>

              {/* Vertical line down */}
              {idx < steps.length - 1 && (
                <div className="absolute" style={{ display: "none" }} />
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-gray-300 mt-4 text-right">
        Updated {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </p>
    </div>
  );
}

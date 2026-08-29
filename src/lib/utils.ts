// src/lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function getOrderStatusColor(status: string): string {
  const map: Record<string, string> = {
    PENDING:           "bg-yellow-100 text-yellow-800",
    CONFIRMED:         "bg-blue-100 text-blue-800",
    PREPARING:         "bg-orange-100 text-orange-800",
    READY:             "bg-green-100 text-green-800",
    OUT_FOR_DELIVERY:  "bg-purple-100 text-purple-800",
    DELIVERED:         "bg-emerald-100 text-emerald-800",
    CANCELLED:         "bg-red-100 text-red-800",
  };
  return map[status] ?? "bg-gray-100 text-gray-800";
}

export function getOrderStatusLabel(status: string): string {
  const map: Record<string, string> = {
    PENDING:           "Pending",
    CONFIRMED:         "Confirmed",
    PREPARING:         "Preparing",
    READY:             "Ready",
    OUT_FOR_DELIVERY:  "On the way",
    DELIVERED:         "Delivered",
    CANCELLED:         "Cancelled",
  };
  return map[status] ?? status;
}

export function generateOrderRef(): string {
  return `EAT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
}

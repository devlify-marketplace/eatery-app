// src/types/index.ts

export type Role = "CUSTOMER" | "STAFF" | "ADMIN";
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type DeliveryType = "DELIVERY" | "PICKUP";
export type Category = "EATERY" | "SNACKS" | "DRINKS";

// ─── User ─────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  avatar?: string;
  createdAt: Date;
}

// ─── Menu ─────────────────────────────────────────────────────────────────────
export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image?: string;
  category: Category;
  tags: string[];
  isAvailable: boolean;
  isFeatured: boolean;
  prepTime: number;
  createdAt: Date;
}

// ─── Cart ─────────────────────────────────────────────────────────────────────
export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  note?: string;
}

// ─── Order ────────────────────────────────────────────────────────────────────
export interface OrderItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  price: number;
  note?: string;
}

export interface Order {
  id: string;
  user: User;
  items: OrderItem[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryType: DeliveryType;
  address?: Address;
  subtotal: number;
  deliveryFee: number;
  total: number;
  note?: string;
  paystackRef?: string;
  estimatedReady?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Address ──────────────────────────────────────────────────────────────────
export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  state: string;
  isDefault: boolean;
}

// ─── API Responses ────────────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  todayOrders: number;
  popularItems: { menuItem: MenuItem; count: number }[];
}

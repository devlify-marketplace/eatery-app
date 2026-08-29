// src/app/orders/[id]/page.tsx
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatPrice, formatDate, getOrderStatusColor, getOrderStatusLabel } from "@/lib/utils";
import Link from "next/link";
import { OrderTracker } from "@/components/orders/OrderTracker";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
  searchParams: { payment?: string };
}

export default async function OrderDetailPage({ params, searchParams }: Props) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const userId = (session.user as any).id;
  const isAdmin = ["ADMIN", "STAFF"].includes((session.user as any).role);

  const order = await db.order.findUnique({
    where: { id: params.id },
    include: {
      items: { include: { menuItem: true } },
      address: true,
      user: { select: { name: true, email: true, phone: true } },
    },
  });

  if (!order) notFound();
  if (!isAdmin && order.userId !== userId) redirect("/orders");

  const paymentResult = searchParams.payment;

  return (
    <main className="max-w-xl mx-auto px-6 py-10">
      {paymentResult === "success" && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-5 mb-6 text-center animate-bounce-in">
          <div className="text-4xl mb-2">🎉</div>
          <p className="font-display font-bold text-green-800 text-lg">Payment successful!</p>
          <p className="text-green-600 text-sm mt-1">Your order is confirmed and being prepared.</p>
        </div>
      )}
      {paymentResult === "failed" && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-6 text-center">
          <p className="font-semibold text-red-800 mb-1">Payment failed</p>
          <p className="text-red-600 text-sm mb-3">Please try again.</p>
          <Link href="/checkout" className="inline-block bg-red-500 text-white px-5 py-2 rounded-xl text-sm font-semibold">Retry payment</Link>
        </div>
      )}

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Order #{order.id.slice(-8).toUpperCase()}</h1>
          <p className="text-gray-400 text-sm mt-0.5">{formatDate(order.createdAt)}</p>
          <p className="text-gray-400 text-xs mt-0.5 capitalize">{order.deliveryType.toLowerCase()}</p>
        </div>
        <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${getOrderStatusColor(order.status)}`}>
          {getOrderStatusLabel(order.status)}
        </span>
      </div>

      {order.status !== "DELIVERED" && order.status !== "CANCELLED" && (
        <OrderTracker orderId={order.id} initialStatus={order.status} deliveryType={order.deliveryType} />
      )}

      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4">
        <h3 className="font-semibold text-sm mb-4">Items ordered</h3>
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.menuItem.name}</p>
                <p className="text-xs text-gray-400">× {item.quantity}{item.note ? ` · ${item.note}` : ""}</p>
              </div>
              <span className="text-sm font-semibold ml-4">{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 mt-4 pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
          <div className="flex justify-between text-gray-500"><span>Delivery fee</span><span>{order.deliveryFee > 0 ? formatPrice(order.deliveryFee) : "Free"}</span></div>
          {order.note && <div className="text-xs text-gray-400 italic pt-1">Note: {order.note}</div>}
          <div className="flex justify-between font-bold text-base pt-1 border-t border-gray-100">
            <span>Total</span><span className="text-orange-600">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>

      {order.address && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4 text-sm">
          <h3 className="font-semibold mb-2">Delivery address</h3>
          <p className="text-gray-600">{order.address.street}, {order.address.city}, {order.address.state}</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 flex items-center justify-between text-sm">
        <span className="text-gray-500 font-medium">Payment</span>
        <span className={`font-bold text-xs px-3 py-1 rounded-full ${
          order.paymentStatus === "PAID"     ? "bg-green-100 text-green-800" :
          order.paymentStatus === "FAILED"   ? "bg-red-100 text-red-800" :
          order.paymentStatus === "REFUNDED" ? "bg-gray-100 text-gray-800" :
                                               "bg-yellow-100 text-yellow-800"}`}>
          {order.paymentStatus}
        </span>
      </div>

      <Link href="/orders" className="block text-center text-sm text-orange-600 font-semibold hover:underline">← All orders</Link>
    </main>
  );
}

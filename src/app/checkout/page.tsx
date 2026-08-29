// src/app/checkout/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useCartStore } from "@/store/cart";
import { formatPrice } from "@/lib/utils";
import { PaystackButton } from "@/components/payment/PaystackButton";

const DELIVERY_FEE = 500;
type Step = "details" | "payment";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, subtotal } = useCartStore();
  const [step, setStep] = useState<Step>("details");
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ street: "", city: "", state: "Kano", note: "", deliveryType: "DELIVERY" });

  const sub = subtotal();
  const deliveryFee = form.deliveryType === "DELIVERY" ? DELIVERY_FEE : 0;
  const total = sub + deliveryFee;

  if (!session) { router.push("/auth/login?redirect=/checkout"); return null; }
  if (items.length === 0) return (
    <main className="max-w-lg mx-auto px-6 py-24 text-center">
      <p className="text-gray-400 mb-6">Your cart is empty.</p>
      <Link href="/menu" className="bg-orange-500 text-white px-8 py-3 rounded-2xl font-semibold inline-block">Browse menu</Link>
    </main>
  );

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ menuItemId: i.menuItem.id, quantity: i.quantity, price: i.menuItem.price, note: i.note })),
          deliveryType: form.deliveryType,
          address: form.deliveryType === "DELIVERY" ? { street: form.street, city: form.city, state: form.state } : null,
          note: form.note, subtotal: sub, deliveryFee, total,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setCreatedOrderId(data.id);
      setStep("payment");
    } catch (err: any) {
      toast.error(err.message || "Failed to create order");
    } finally {
      setLoading(false);
    }
  }

  const user = session.user as any;

  return (
    <main className="max-w-xl mx-auto px-6 py-10">
      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-8">
        {(["details", "payment"] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-3">
            {i > 0 && <div className="w-8 h-px bg-gray-200" />}
            <div className={`flex items-center gap-2 text-sm font-semibold ${step === s ? "text-orange-600" : step === "payment" && s === "details" ? "text-green-600" : "text-gray-400"}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step === s ? "bg-orange-500 text-white" : step === "payment" && s === "details" ? "bg-green-500 text-white" : "bg-gray-100 text-gray-400"}`}>
                {step === "payment" && s === "details" ? "✓" : i + 1}
              </span>
              {s === "details" ? "Delivery details" : "Payment"}
            </div>
          </div>
        ))}
      </div>

      <h1 className="font-display text-3xl font-bold mb-6">{step === "details" ? "Delivery details" : "Pay for your order"}</h1>

      {step === "details" && (
        <form onSubmit={handleCreateOrder} className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            {[{ value: "DELIVERY", label: "🛵 Delivery", sub: `+${formatPrice(DELIVERY_FEE)}` }, { value: "PICKUP", label: "🏪 Pickup", sub: "Free" }].map((opt) => (
              <button key={opt.value} type="button" onClick={() => setForm({ ...form, deliveryType: opt.value })}
                className={`py-3 px-4 rounded-2xl border text-sm font-semibold transition-all text-left ${form.deliveryType === opt.value ? "bg-orange-500 text-white border-orange-500" : "bg-white border-gray-200 text-gray-600 hover:border-orange-300"}`}>
                <div>{opt.label}</div>
                <div className={`text-xs mt-0.5 font-normal ${form.deliveryType === opt.value ? "text-orange-100" : "text-gray-400"}`}>{opt.sub}</div>
              </button>
            ))}
          </div>
          {form.deliveryType === "DELIVERY" && (
            <div className="space-y-3">
              <input required placeholder="Street address" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })}
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
                <input placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300" />
              </div>
            </div>
          )}
          <textarea placeholder="Special instructions? (optional)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={2}
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-300 resize-none" />
          <div className="bg-gray-50 rounded-2xl p-4 space-y-2 text-sm">
            {items.map(({ menuItem, quantity }) => (
              <div key={menuItem.id} className="flex justify-between text-gray-600">
                <span>{menuItem.name} × {quantity}</span><span>{formatPrice(menuItem.price * quantity)}</span>
              </div>
            ))}
            <div className="border-t border-gray-200 pt-2 mt-2 space-y-1">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>{formatPrice(sub)}</span></div>
              <div className="flex justify-between text-gray-500"><span>Delivery</span><span>{deliveryFee > 0 ? formatPrice(deliveryFee) : "Free"}</span></div>
              <div className="flex justify-between font-bold text-base pt-1"><span>Total</span><span className="text-orange-600">{formatPrice(total)}</span></div>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold py-4 rounded-2xl transition-all">
            {loading ? "Creating order..." : "Continue to payment →"}
          </button>
        </form>
      )}

      {step === "payment" && createdOrderId && (
        <div className="space-y-6">
          <div className="bg-green-50 border border-green-200 rounded-2xl p-5 text-center">
            <p className="text-green-700 text-sm font-medium mb-1">Order created successfully</p>
            <p className="font-display font-bold text-3xl text-green-800">{formatPrice(total)}</p>
            <p className="text-green-600 text-xs mt-1">Order #{createdOrderId.slice(-8).toUpperCase()}</p>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-4 text-sm text-gray-600">
            <p className="font-semibold text-gray-800 mb-3">Payment options accepted</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {["Debit/credit card", "Bank transfer", "USSD", "QR code"].map((opt) => (
                <div key={opt} className="flex items-center gap-2">
                  <span className="w-4 h-4 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-xs font-bold">✓</span>
                  {opt}
                </div>
              ))}
            </div>
          </div>
          <PaystackButton orderId={createdOrderId} email={user.email} amount={total} customerName={user.name || "Customer"} />
          <button onClick={() => setStep("details")} className="w-full text-sm text-gray-400 hover:text-gray-600 py-2 transition-colors">
            ← Back to details
          </button>
        </div>
      )}
    </main>
  );
}

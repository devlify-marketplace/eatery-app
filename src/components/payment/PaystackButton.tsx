// src/components/payment/PaystackButton.tsx
// Uses Paystack's official inline JS popup.
// Docs: https://paystack.com/docs/payments/accept-payments/#popup

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useCartStore } from "@/store/cart";

interface PaystackButtonProps {
  orderId: string;
  email: string;
  amount: number; // in NGN (NOT kobo — we convert here)
  customerName: string;
  onSuccess?: () => void;
  onClose?: () => void;
  disabled?: boolean;
}

declare global {
  interface Window {
    PaystackPop: {
      setup: (config: PaystackConfig) => { openIframe: () => void };
    };
  }
}

interface PaystackConfig {
  key: string;
  email: string;
  amount: number;
  ref: string;
  currency: string;
  firstname?: string;
  lastname?: string;
  metadata: Record<string, any>;
  callback: (response: { reference: string }) => void;
  onClose: () => void;
}

export function PaystackButton({
  orderId,
  email,
  amount,
  customerName,
  onSuccess,
  onClose,
  disabled = false,
}: PaystackButtonProps) {
  const router = useRouter();
  const clearCart = useCartStore((s) => s.clearCart);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const scriptRef = useRef<HTMLScriptElement | null>(null);

  // Load Paystack inline script once
  useEffect(() => {
    if (document.getElementById("paystack-script")) {
      setScriptLoaded(true);
      return;
    }
    const script = document.createElement("script");
    script.id = "paystack-script";
    script.src = "https://js.paystack.co/v1/inline.js";
    script.async = true;
    script.onload = () => setScriptLoaded(true);
    script.onerror = () => toast.error("Failed to load payment gateway");
    document.body.appendChild(script);
    scriptRef.current = script;
  }, []);

  function generateRef(): string {
    return `EAT-${orderId}-${Date.now()}`;
  }

  function handlePay() {
    if (!scriptLoaded || !window.PaystackPop) {
      toast.error("Payment gateway not ready. Please try again.");
      return;
    }

    setLoading(true);
    const reference = generateRef();
    const [firstname, ...rest] = customerName.split(" ");

    const handler = window.PaystackPop.setup({
      key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!,
      email,
      amount: Math.round(amount * 100), // convert NGN → kobo
      ref: reference,
      currency: "NGN",
      firstname,
      lastname: rest.join(" ") || undefined,
      metadata: {
        orderId,
        custom_fields: [
          {
            display_name: "Order ID",
            variable_name: "order_id",
            value: orderId,
          },
        ],
      },
      callback: (response) => {
        // Payment completed — redirect to verify endpoint
        setLoading(false);
        clearCart();
        router.push(
          `/api/payment/verify?reference=${response.reference}&orderId=${orderId}`
        );
      },
      onClose: () => {
        setLoading(false);
        toast("Payment cancelled", { icon: "⚠️" });
        onClose?.();
      },
    });

    handler.openIframe();
  }

  return (
    <button
      onClick={handlePay}
      disabled={disabled || loading || !scriptLoaded}
      className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-bold py-4 rounded-2xl text-base transition-all hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
    >
      {loading ? (
        <>
          <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          Opening payment...
        </>
      ) : !scriptLoaded ? (
        "Loading..."
      ) : (
        <>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
            <line x1="1" y1="10" x2="23" y2="10"/>
          </svg>
          Pay with Paystack
        </>
      )}
    </button>
  );
}

// src/app/api/payment/verify/route.ts
// Called after Paystack redirects back to your site (callback URL)
// Verifies the transaction directly with Paystack's REST API

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }

    const { searchParams } = new URL(req.url);
    const reference = searchParams.get("reference") || searchParams.get("ref");
    const orderId = searchParams.get("orderId");

    if (!reference || !orderId) {
      return NextResponse.redirect(
        new URL(`/orders/${orderId}?payment=missing_ref`, req.url)
      );
    }

    // Call Paystack verify endpoint
    const paystackRes = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const paystackData = await paystackRes.json();

    if (!paystackData.status || paystackData.data?.status !== "success") {
      // Payment failed or pending — redirect to order page with error
      return NextResponse.redirect(
        new URL(`/orders/${orderId}?payment=failed`, req.url)
      );
    }

    // Verify amount matches (in kobo — Paystack uses lowest currency unit)
    const order = await db.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return NextResponse.redirect(new URL("/orders?payment=order_not_found", req.url));
    }

    const expectedKobo = Math.round(order.total * 100);
    const paidKobo = paystackData.data.amount;

    if (paidKobo < expectedKobo) {
      console.error(
        `Amount mismatch for order ${orderId}: expected ${expectedKobo}, got ${paidKobo}`
      );
      return NextResponse.redirect(
        new URL(`/orders/${orderId}?payment=amount_mismatch`, req.url)
      );
    }

    // Update order — idempotent (webhook may have already done this)
    await db.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "PAID",
        status: order.status === "PENDING" ? "CONFIRMED" : order.status,
        paystackRef: reference,
      },
    });

    return NextResponse.redirect(
      new URL(`/orders/${orderId}?payment=success`, req.url)
    );
  } catch (error) {
    console.error("Payment verify error:", error);
    return NextResponse.redirect(new URL("/orders?payment=error", req.url));
  }
}

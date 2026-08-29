// src/app/api/payment/webhook/route.ts
// Paystack POSTs here after every payment event.
// This is the authoritative confirmation — always verify HMAC signature.
// Register this URL in Paystack dashboard → Settings → Webhooks

import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/lib/db";

// Disable body parsing so we can read raw bytes for HMAC
export const config = { api: { bodyParser: false } };

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-paystack-signature");

    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }

    // ── HMAC verification ──────────────────────────────────────
    const secret = process.env.PAYSTACK_SECRET_KEY!;
    const expectedSig = crypto
      .createHmac("sha512", secret)
      .update(rawBody)
      .digest("hex");

    if (expectedSig !== signature) {
      console.warn("Paystack webhook: invalid signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(rawBody);
    console.log("Paystack webhook received:", event.event);

    // ── Handle events ──────────────────────────────────────────
    switch (event.event) {
      case "charge.success": {
        await handleChargeSuccess(event.data);
        break;
      }
      case "refund.failed":
      case "refund.processed": {
        await handleRefund(event.data);
        break;
      }
      default:
        console.log(`Unhandled Paystack event: ${event.event}`);
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    // Still return 200 — returning 5xx causes Paystack to retry
    return NextResponse.json({ received: true });
  }
}

// ── Handlers ──────────────────────────────────────────────────

async function handleChargeSuccess(data: any) {
  const reference = data.reference;
  const metadata = data.metadata || {};
  const orderId = metadata.orderId || data.metadata?.orderId;

  if (!orderId) {
    console.warn("charge.success: no orderId in metadata", { reference });
    return;
  }

  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) {
    console.warn("charge.success: order not found", { orderId });
    return;
  }

  // Idempotency check — don't process twice
  if (order.paymentStatus === "PAID") {
    console.log("charge.success: already paid, skipping", { orderId });
    return;
  }

  // Verify amount (in kobo)
  const expectedKobo = Math.round(order.total * 100);
  if (data.amount < expectedKobo) {
    console.error("charge.success: amount mismatch", {
      orderId,
      expected: expectedKobo,
      received: data.amount,
    });
    return;
  }

  await db.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: "PAID",
      status: "CONFIRMED",
      paystackRef: reference,
    },
  });

  console.log("Order confirmed via webhook:", orderId);

  // TODO: Send confirmation SMS/email to customer
  // await sendOrderConfirmation(order);
}

async function handleRefund(data: any) {
  const reference = data.transaction_reference;
  if (!reference) return;

  const order = await db.order.findFirst({
    where: { paystackRef: reference },
  });

  if (!order) return;

  await db.order.update({
    where: { id: order.id },
    data: {
      paymentStatus:
        data.status === "processed" ? "REFUNDED" : order.paymentStatus,
    },
  });

  console.log("Refund processed for order:", order.id);
}

// src/app/api/orders/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendOrderStatusPush } from "@/lib/push";
import { sendEmail, orderStatusEmail } from "@/lib/email";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const userId  = (session.user as any).id;
    const isAdmin = ["ADMIN", "STAFF"].includes((session.user as any).role);
    const order   = await db.order.findUnique({
      where: { id: params.id },
      include: { items: { include: { menuItem: true } }, user: { select: { id: true, name: true, email: true, phone: true } }, address: true },
    });
    if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (!isAdmin && order.userId !== userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json(order);
  } catch { return NextResponse.json({ error: "Server error" }, { status: 500 }); }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    const role    = (session?.user as any)?.role;
    if (!session || !["ADMIN", "STAFF"].includes(role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { status, estimatedReady } = body;

    const order = await db.order.update({
      where: { id: params.id },
      data: {
        ...(status         ? { status }        : {}),
        ...(estimatedReady ? { estimatedReady: new Date(estimatedReady) } : {}),
      },
      include: {
        user:  { select: { name: true, email: true } },
        items: { include: { menuItem: { select: { name: true, price: true } } } },
        address: true,
      },
    });

    // Fire notifications in background (don't await — don't block response)
    if (status) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

      // Push notifications
      Promise.resolve().then(async () => {
        try {
          const subs = await (db as any).pushSubscription.findMany({ where: { userId: order.userId } });
          for (const sub of subs) {
            const ok = await sendOrderStatusPush(
              { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
              order.id, status
            );
            if (!ok) await (db as any).pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
          }
        } catch (e) { console.error("Push error:", e); }
      });

      // Email notification
      Promise.resolve().then(async () => {
        try {
          const emailData = orderStatusEmail({ customerName: order.user.name, orderId: order.id, status, appUrl });
          if (emailData) await sendEmail({ to: order.user.email, ...emailData });
        } catch (e) { console.error("Email error:", e); }
      });
    }

    return NextResponse.json(order);
  } catch { return NextResponse.json({ error: "Update failed" }, { status: 500 }); }
}

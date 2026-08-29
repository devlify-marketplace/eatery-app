// src/app/api/orders/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendEmail, orderConfirmationEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const userId  = (session.user as any).id;
    const isAdmin = ["ADMIN", "STAFF"].includes((session.user as any).role);
    const orders  = await db.order.findMany({
      where: isAdmin ? {} : { userId },
      include: { items: { include: { menuItem: true } }, user: { select: { id: true, name: true, email: true, phone: true } }, address: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(orders);
  } catch { return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const userId = (session.user as any).id;
    const body   = await req.json();
    const { items, deliveryType, address, note, subtotal, deliveryFee, total } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No items in order" }, { status: 400 });
    }

    let addressId: string | undefined;
    if (deliveryType === "DELIVERY" && address) {
      const newAddress = await db.address.create({
        data: { userId, label: "Order address", street: address.street, city: address.city, state: address.state },
      });
      addressId = newAddress.id;
    }

    const order = await db.order.create({
      data: {
        userId, addressId, deliveryType, note, subtotal, deliveryFee, total,
        status: "PENDING", paymentStatus: "PENDING",
        items: { create: items.map((i: any) => ({ menuItemId: i.menuItemId, quantity: i.quantity, price: i.price, note: i.note })) },
      },
      include: {
        items: { include: { menuItem: { select: { name: true, price: true } } } },
        user:  { select: { name: true, email: true } },
        address: true,
      },
    });

    // Send order confirmation email in background
    Promise.resolve().then(async () => {
      try {
        const appUrl    = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
        const emailData = orderConfirmationEmail({
          customerName: order.user.name,
          orderId:      order.id,
          items: order.items.map((i) => ({ name: i.menuItem.name, quantity: i.quantity, price: i.price })),
          subtotal, deliveryFee, total, deliveryType,
          address: order.address ? `${order.address.street}, ${order.address.city}, ${order.address.state}` : undefined,
          appUrl,
        });
        await sendEmail({ to: order.user.email, ...emailData });
      } catch (e) { console.error("Confirmation email error:", e); }
    });

    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}

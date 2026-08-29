// src/app/api/orders/[id]/confirm/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { ref } = await req.json();

    // Verify with Paystack
    const verify = await fetch(`https://api.paystack.co/transaction/verify/${ref}`, {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    });
    const data = await verify.json();

    if (data.data?.status === "success") {
      const order = await db.order.update({
        where: { id: params.id },
        data: { paymentStatus: "PAID", status: "CONFIRMED" },
      });
      return NextResponse.json(order);
    }

    return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

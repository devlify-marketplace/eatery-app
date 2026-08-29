// src/app/api/menu/[id]/route.ts

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

function isAdmin(session: any) {
  return session && ["ADMIN", "STAFF"].includes(session.user?.role);
}

// GET /api/menu/[id]
export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const item = await db.menuItem.findUnique({ where: { id: params.id } });
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(item);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// PATCH /api/menu/[id] — partial update
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!isAdmin(session)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();

    // Whitelist updatable fields
    const allowed = ["name", "description", "price", "image", "category",
      "tags", "isAvailable", "isFeatured", "prepTime"];
    const data = Object.fromEntries(
      Object.entries(body).filter(([k]) => allowed.includes(k))
    );

    const item = await db.menuItem.update({ where: { id: params.id }, data });
    return NextResponse.json(item);
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

// DELETE /api/menu/[id]
export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!isAdmin(session)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await db.menuItem.delete({ where: { id: params.id } });
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}

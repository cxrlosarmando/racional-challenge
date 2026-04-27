import { NextRequest, NextResponse } from "next/server";
import { createOrder, getRecentOrders } from "@/services/firestore";
import { stockOrderSchema } from "@/schemas";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = stockOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const id = await createOrder(parsed.data);
  return NextResponse.json({ id }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const count = Number(searchParams.get("count") ?? 10);
  if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
  const orders = await getRecentOrders(userId, count);
  return NextResponse.json(orders);
}

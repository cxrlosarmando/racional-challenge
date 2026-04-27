import { NextRequest, NextResponse } from "next/server";
import { createTransaction, getRecentTransactions } from "@/services/firestore";
import { transactionSchema } from "@/schemas";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = transactionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const id = await createTransaction(parsed.data);
  return NextResponse.json({ id }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const count = Number(searchParams.get("count") ?? 10);
  if (!userId) return NextResponse.json({ error: "userId required" }, { status: 400 });
  const transactions = await getRecentTransactions(userId, count);
  return NextResponse.json(transactions);
}

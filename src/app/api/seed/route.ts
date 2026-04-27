import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export async function GET() {
  return NextResponse.json({
    users: [...store.users.values()],
    portfolios: [...store.portfolios.values()],
    transactions: [...store.transactions.values()],
    orders: [...store.orders.values()],
  });
}

import { useQuery } from "@tanstack/react-query";
import type { Transaction, StockOrder, Movement } from "@/types";

async function fetchMovements(userId: string): Promise<Movement[]> {
  const [txRes, ordRes] = await Promise.all([
    fetch(`/api/transactions?userId=${userId}&count=20`),
    fetch(`/api/orders?userId=${userId}&count=20`),
  ]);
  const transactions: Transaction[] = await txRes.json();
  const orders: StockOrder[] = await ordRes.json();

  const txMovements: Movement[] = transactions.map((t) => ({
    id: t.id,
    type: "transaction",
    date: t.createdAt,
    description: t.type === "deposit" ? "Depósito" : "Retiro",
    amount: t.type === "deposit" ? t.amount : -t.amount,
    side: t.type,
  }));

  const orderMovements: Movement[] = orders.map((o) => ({
    id: o.id,
    type: "order",
    date: o.createdAt,
    description: `${o.side === "buy" ? "Compra" : "Venta"} ${o.ticker} x${o.quantity}`,
    amount: o.side === "buy" ? -(o.quantity * o.price) : o.quantity * o.price,
    side: o.side,
  }));

  return [...txMovements, ...orderMovements].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function useMovements(userId: string) {
  return useQuery({
    queryKey: ["movements", userId],
    queryFn: () => fetchMovements(userId),
    enabled: !!userId,
  });
}

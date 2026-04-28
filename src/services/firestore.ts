import { prisma } from "@/lib/prisma";
import type { User, Portfolio, Transaction, StockOrder } from "@/types";

// ── Users ──────────────────────────────────────────────────
export async function getUser(userId: string): Promise<User | null> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;
  return { ...user, phone: user.phone ?? undefined, createdAt: user.createdAt.toISOString(), updatedAt: user.updatedAt.toISOString() };
}

export async function updateUser(userId: string, data: Partial<User>) {
  await prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.email && { email: data.email }),
      ...(data.phone !== undefined && { phone: data.phone }),
    },
  });
}

export async function createUser(
  data: Omit<User, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const user = await prisma.user.create({ data });
  return user.id;
}

// ── Portfolios ─────────────────────────────────────────────
export async function getPortfolio(userId: string): Promise<Portfolio | null> {
  const p = await prisma.portfolio.findFirst({ where: { userId } });
  if (!p) return null;
  return { ...p, description: p.description ?? undefined, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString() };
}

export async function updatePortfolio(portfolioId: string, data: Partial<Portfolio>) {
  await prisma.portfolio.update({
    where: { id: portfolioId },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.currency && { currency: data.currency }),
      ...(data.cashBalance !== undefined && { cashBalance: data.cashBalance }),
    },
  });
}

export async function createPortfolio(
  data: Omit<Portfolio, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const p = await prisma.portfolio.create({ data });
  return p.id;
}

// ── Transactions ───────────────────────────────────────────
export async function createTransaction(
  data: Omit<Transaction, "id" | "createdAt">
): Promise<string> {
  const tx = await prisma.$transaction(async (db) => {
    const created = await db.transaction.create({ data });

    const portfolio = await db.portfolio.findFirst({ where: { userId: data.userId } });
    if (portfolio) {
      const delta = data.type === "deposit" ? data.amount : -data.amount;
      await db.portfolio.update({
        where: { id: portfolio.id },
        data: { cashBalance: portfolio.cashBalance + delta },
      });
    }

    return created;
  });

  return tx.id;
}

export async function getRecentTransactions(
  userId: string,
  count = 10
): Promise<Transaction[]> {
  const rows = await prisma.transaction.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: count,
  });
  return rows.map((r) => ({
    ...r,
    type: r.type as Transaction["type"],
    description: r.description ?? undefined,
    createdAt: r.createdAt.toISOString(),
  }));
}

// ── Orders ─────────────────────────────────────────────────
export async function createOrder(
  data: Omit<StockOrder, "id" | "createdAt" | "status">
): Promise<string> {
  const order = await prisma.$transaction(async (db) => {
    const created = await db.stockOrder.create({ data: { ...data, status: "executed" } });

    const portfolio = await db.portfolio.findFirst({ where: { userId: data.userId } });
    if (portfolio) {
      const total = data.quantity * data.price;
      const delta = data.side === "buy" ? -total : total;
      await db.portfolio.update({
        where: { id: portfolio.id },
        data: { cashBalance: portfolio.cashBalance + delta },
      });
    }

    return created;
  });

  return order.id;
}

export async function getRecentOrders(
  userId: string,
  count = 10
): Promise<StockOrder[]> {
  const rows = await prisma.stockOrder.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: count,
  });
  return rows.map((r) => ({
    ...r,
    side: r.side as StockOrder["side"],
    status: r.status as StockOrder["status"],
    createdAt: r.createdAt.toISOString(),
  }));
}

// ── Portfolio Summary ──────────────────────────────────────
export async function getPortfolioSummary(userId: string) {
  const [portfolio, transactions, orders] = await Promise.all([
    getPortfolio(userId),
    getRecentTransactions(userId, 20),
    getRecentOrders(userId, 20),
  ]);

  if (!portfolio) return null;

  const totalDeposited = transactions
    .filter((t) => t.type === "deposit")
    .reduce((acc, t) => acc + t.amount, 0);

  const totalWithdrawn = transactions
    .filter((t) => t.type === "withdrawal")
    .reduce((acc, t) => acc + t.amount, 0);

  const totalInvested = orders
    .filter((o) => o.side === "buy" && o.status === "executed")
    .reduce((acc, o) => acc + o.quantity * o.price, 0);

  return {
    portfolio,
    cashBalance: portfolio.cashBalance,
    totalInvested,
    totalDeposited,
    totalWithdrawn,
    openOrders: orders.filter((o) => o.status === "pending"),
    recentTransactions: transactions.slice(0, 5),
    recentOrders: orders.slice(0, 5),
  };
}

// ── Seed ───────────────────────────────────────────────────
export async function seedUser1() {
  const exists = await prisma.user.findUnique({ where: { id: "user1" } });
  if (exists) return { alreadySeeded: true };

  await prisma.user.create({
    data: {
      id: "user1",
      name: "Carlos Armando",
      email: "carlos.armandor28@gmail.com",
      phone: "+56912345678",
      portfolios: {
        create: {
          id: "portfolio1",
          name: "Mi portafolio",
          description: "Portafolio principal de inversiones",
          cashBalance: 10000,
          currency: "USD",
        },
      },
    },
  });

  return { seeded: true };
}

import { store } from "@/lib/store";
import type { User, Portfolio, Transaction, StockOrder } from "@/types";

// ── Users ──────────────────────────────────────────────────
export async function getUser(userId: string): Promise<User | null> {
  return store.users.get(userId) ?? null;
}

export async function updateUser(userId: string, data: Partial<User>) {
  const user = store.users.get(userId);
  if (!user) throw new Error("User not found");
  store.users.set(userId, { ...user, ...data, updatedAt: new Date().toISOString() });
}

export async function createUser(
  data: Omit<User, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const id = store.generateId();
  const now = new Date().toISOString();
  store.users.set(id, { id, ...data, createdAt: now, updatedAt: now });
  return id;
}

// ── Portfolios ─────────────────────────────────────────────
export async function getPortfolio(userId: string): Promise<Portfolio | null> {
  for (const p of store.portfolios.values()) {
    if (p.userId === userId) return p;
  }
  return null;
}

export async function updatePortfolio(portfolioId: string, data: Partial<Portfolio>) {
  const portfolio = store.portfolios.get(portfolioId);
  if (!portfolio) throw new Error("Portfolio not found");
  store.portfolios.set(portfolioId, {
    ...portfolio,
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function createPortfolio(
  data: Omit<Portfolio, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const id = store.generateId();
  const now = new Date().toISOString();
  store.portfolios.set(id, { id, ...data, createdAt: now, updatedAt: now });
  return id;
}

// ── Transactions ───────────────────────────────────────────
export async function createTransaction(
  data: Omit<Transaction, "id" | "createdAt">
): Promise<string> {
  const id = store.generateId();
  const tx: Transaction = { id, ...data, createdAt: new Date().toISOString() };
  store.transactions.set(id, tx);

  const portfolio = await getPortfolio(data.userId);
  if (portfolio) {
    const delta = data.type === "deposit" ? data.amount : -data.amount;
    await updatePortfolio(portfolio.id, { cashBalance: portfolio.cashBalance + delta });
  }

  return id;
}

export async function getRecentTransactions(
  userId: string,
  count = 10
): Promise<Transaction[]> {
  return [...store.transactions.values()]
    .filter((t) => t.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, count);
}

// ── Orders ─────────────────────────────────────────────────
export async function createOrder(
  data: Omit<StockOrder, "id" | "createdAt" | "status">
): Promise<string> {
  const id = store.generateId();
  const order: StockOrder = {
    id,
    ...data,
    status: "executed",
    createdAt: new Date().toISOString(),
  };
  store.orders.set(id, order);

  const portfolio = await getPortfolio(data.userId);
  if (portfolio) {
    const total = data.quantity * data.price;
    const delta = data.side === "buy" ? -total : total;
    await updatePortfolio(portfolio.id, { cashBalance: portfolio.cashBalance + delta });
  }

  return id;
}

export async function getRecentOrders(
  userId: string,
  count = 10
): Promise<StockOrder[]> {
  return [...store.orders.values()]
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, count);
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

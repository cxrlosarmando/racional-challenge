export type TransactionType = "deposit" | "withdrawal";
export type OrderSide = "buy" | "sell";
export type OrderStatus = "pending" | "executed" | "cancelled";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  description?: string;
  cashBalance: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  portfolioId: string;
  type: TransactionType;
  amount: number;
  date: string;
  description?: string;
  createdAt: string;
}

export interface StockOrder {
  id: string;
  userId: string;
  portfolioId: string;
  side: OrderSide;
  ticker: string;
  quantity: number;
  price: number;
  status: OrderStatus;
  date: string;
  createdAt: string;
}

export interface PortfolioSummary {
  portfolio: Portfolio;
  cashBalance: number;
  totalInvested: number;
  totalDeposited: number;
  totalWithdrawn: number;
  openOrders: StockOrder[];
  recentTransactions: Transaction[];
  recentOrders: StockOrder[];
}

export interface EvolutionPoint {
  date: string;
  portfolioValue: number;
  portfolioIndex: number;
  dailyReturn: number;
  contributions: number;
}

export interface InvestmentEvolution {
  array: EvolutionPoint[];
}

export interface Movement {
  id: string;
  type: "transaction" | "order";
  date: string;
  description: string;
  amount: number;
  side?: OrderSide | TransactionType;
}

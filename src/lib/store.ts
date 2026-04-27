import type { User, Portfolio, Transaction, StockOrder } from "@/types";

// In-memory store pre-seeded with user1 for the demo.
// In production this would be replaced by a real database (PostgreSQL, own Firestore, etc.)

const now = new Date().toISOString();

export const store = {
  users: new Map<string, User>([
    [
      "user1",
      {
        id: "user1",
        name: "Carlos Armando",
        email: "carlos.armandor28@gmail.com",
        phone: "+56912345678",
        createdAt: now,
        updatedAt: now,
      },
    ],
  ]),

  portfolios: new Map<string, Portfolio>([
    [
      "portfolio1",
      {
        id: "portfolio1",
        userId: "user1",
        name: "Mi portafolio",
        description: "Portafolio principal de inversiones",
        cashBalance: 10000,
        currency: "USD",
        createdAt: now,
        updatedAt: now,
      },
    ],
  ]),

  transactions: new Map<string, Transaction>(),

  orders: new Map<string, StockOrder>(),

  nextId: 1000,

  generateId(): string {
    return String(++this.nextId);
  },
};

import { z } from "zod";

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

export const updatePortfolioSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  currency: z.string().length(3).optional(),
});

export const transactionSchema = z.object({
  userId: z.string().min(1),
  portfolioId: z.string().min(1),
  type: z.enum(["deposit", "withdrawal"]),
  amount: z.number().positive(),
  date: z.string().min(1),
  description: z.string().optional(),
});

export const stockOrderSchema = z.object({
  userId: z.string().min(1),
  portfolioId: z.string().min(1),
  side: z.enum(["buy", "sell"]),
  ticker: z.string().min(1).max(10).toUpperCase(),
  quantity: z.number().positive().int(),
  price: z.number().positive(),
  date: z.string().min(1),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdatePortfolioInput = z.infer<typeof updatePortfolioSchema>;
export type TransactionInput = z.infer<typeof transactionSchema>;
export type StockOrderInput = z.infer<typeof stockOrderSchema>;

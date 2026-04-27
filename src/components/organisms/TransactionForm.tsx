"use client";

import { useTransactionForm } from "@/hooks/useTransactionForm";
import { usePortfolioSummary } from "@/hooks/usePortfolioSummary";
import { Button } from "@/components/atoms/Button";
import { cn, formatCurrency } from "@/lib/utils";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

const USER_ID = "user1";
const PORTFOLIO_ID = "portfolio1";

const QUICK_AMOUNTS = [500, 1000, 5000, 10000];

export function TransactionForm() {
  const { form, setField, submit, loading } = useTransactionForm(USER_ID, PORTFOLIO_ID);
  const { data: summary } = usePortfolioSummary(USER_ID);

  const isDeposit = form.type === "deposit";
  const amount = Number(form.amount) || 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Tab toggle */}
      <div className="grid grid-cols-2">
        <button
          onClick={() => setField("type", "deposit")}
          className={cn(
            "flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-all",
            isDeposit
              ? "bg-emerald-500/10 text-emerald-400 border-b-2 border-emerald-500"
              : "text-slate-500 hover:text-slate-300 border-b-2 border-slate-800"
          )}
        >
          <ArrowDownLeft size={16} />
          Depositar
        </button>
        <button
          onClick={() => setField("type", "withdrawal")}
          className={cn(
            "flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-all",
            !isDeposit
              ? "bg-red-500/10 text-red-400 border-b-2 border-red-500"
              : "text-slate-500 hover:text-slate-300 border-b-2 border-slate-800"
          )}
        >
          <ArrowUpRight size={16} />
          Retirar
        </button>
      </div>

      <div className="p-5 flex flex-col gap-5">
        {/* Balance available */}
        {summary && (
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500">Saldo disponible</span>
            <span className="font-semibold text-slate-300">
              {formatCurrency(summary.cashBalance)}
            </span>
          </div>
        )}

        {/* Amount input */}
        <div>
          <label className="text-xs text-slate-500 uppercase tracking-widest mb-2 block">
            Monto
          </label>
          <div
            className={cn(
              "flex items-center gap-2 bg-slate-800 rounded-xl px-4 py-3 border-2 transition-colors",
              isDeposit ? "border-emerald-500/40 focus-within:border-emerald-500" : "border-red-500/40 focus-within:border-red-500"
            )}
          >
            <span className="text-slate-400 font-semibold text-lg">$</span>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setField("amount", e.target.value)}
              className="flex-1 bg-transparent text-xl font-bold text-slate-100 placeholder-slate-600 outline-none tabular-nums"
            />
          </div>
        </div>

        {/* Quick amount buttons */}
        <div className="grid grid-cols-4 gap-2">
          {QUICK_AMOUNTS.map((q) => (
            <button
              key={q}
              onClick={() => setField("amount", String(q))}
              className={cn(
                "text-xs font-semibold py-2 rounded-lg border transition-all",
                form.amount === String(q)
                  ? isDeposit
                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                    : "bg-red-500/20 border-red-500/50 text-red-400"
                  : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-300"
              )}
            >
              ${q >= 1000 ? `${q / 1000}k` : q}
            </button>
          ))}
        </div>

        {/* Date */}
        <div>
          <label className="text-xs text-slate-500 uppercase tracking-widest mb-2 block">
            Fecha
          </label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setField("date", e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
        </div>

        {/* Summary pill */}
        {amount > 0 && (
          <div
            className={cn(
              "rounded-xl px-4 py-3 flex justify-between items-center text-sm",
              isDeposit ? "bg-emerald-500/10" : "bg-red-500/10"
            )}
          >
            <span className={isDeposit ? "text-emerald-400" : "text-red-400"}>
              {isDeposit ? "Recibirás" : "Retirarás"}
            </span>
            <span className={cn("font-bold text-base tabular-nums", isDeposit ? "text-emerald-400" : "text-red-400")}>
              {formatCurrency(amount)}
            </span>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={submit}
          disabled={loading || !amount}
          className={cn(
            "w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            isDeposit
              ? "bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20"
              : "bg-red-500 hover:bg-red-400 text-white shadow-lg shadow-red-500/20"
          )}
        >
          {loading && (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          )}
          {isDeposit ? "Confirmar depósito" : "Confirmar retiro"}
        </button>
      </div>
    </div>
  );
}

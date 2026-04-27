"use client";

import { useOrderForm } from "@/hooks/useOrderForm";
import { usePortfolioSummary } from "@/hooks/usePortfolioSummary";
import { cn, formatCurrency } from "@/lib/utils";
import { TrendingUp, TrendingDown, ChevronDown } from "lucide-react";

const USER_ID = "user1";
const PORTFOLIO_ID = "portfolio1";

const POPULAR_TICKERS = ["AAPL", "MSFT", "AMZN", "GOOGL", "TSLA", "NVDA"];
const QUICK_QTY = [1, 5, 10, 25];

export function OrderForm() {
  const { form, setField, submit, loading } = useOrderForm(USER_ID, PORTFOLIO_ID);
  const { data: summary } = usePortfolioSummary(USER_ID);

  const isBuy = form.side === "buy";
  const total =
    form.quantity && form.price ? Number(form.quantity) * Number(form.price) : 0;

  const maxAffordable =
    summary && form.price
      ? Math.floor(summary.cashBalance / Number(form.price))
      : null;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
      {/* Buy / Sell toggle */}
      <div className="grid grid-cols-2">
        <button
          onClick={() => setField("side", "buy")}
          className={cn(
            "flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-all",
            isBuy
              ? "bg-emerald-500/10 text-emerald-400 border-b-2 border-emerald-500"
              : "text-slate-500 hover:text-slate-300 border-b-2 border-slate-800"
          )}
        >
          <TrendingUp size={16} />
          Comprar
        </button>
        <button
          onClick={() => setField("side", "sell")}
          className={cn(
            "flex items-center justify-center gap-2 py-4 text-sm font-semibold transition-all",
            !isBuy
              ? "bg-red-500/10 text-red-400 border-b-2 border-red-500"
              : "text-slate-500 hover:text-slate-300 border-b-2 border-slate-800"
          )}
        >
          <TrendingDown size={16} />
          Vender
        </button>
      </div>

      <div className="p-5 flex flex-col gap-5">
        {/* Balance */}
        {summary && (
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500">Poder de compra</span>
            <span className="font-semibold text-slate-300">
              {formatCurrency(summary.cashBalance)}
            </span>
          </div>
        )}

        {/* Ticker */}
        <div>
          <label className="text-xs text-slate-500 uppercase tracking-widest mb-2 block">
            Acción
          </label>
          <input
            type="text"
            placeholder="Ej: AAPL, TSLA, MSFT..."
            value={form.ticker}
            onChange={(e) => setField("ticker", e.target.value.toUpperCase())}
            className={cn(
              "w-full bg-slate-800 rounded-xl px-4 py-3 text-xl font-bold tracking-widest text-slate-100",
              "placeholder-slate-600 border-2 outline-none transition-colors uppercase",
              isBuy
                ? "border-emerald-500/40 focus:border-emerald-500"
                : "border-red-500/40 focus:border-red-500"
            )}
          />
          {/* Quick tickers */}
          <div className="flex gap-1.5 flex-wrap mt-2">
            {POPULAR_TICKERS.map((t) => (
              <button
                key={t}
                onClick={() => setField("ticker", t)}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-lg border font-mono transition-all",
                  form.ticker === t
                    ? isBuy
                      ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                      : "bg-red-500/20 border-red-500/50 text-red-400"
                    : "bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-300"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Price */}
        <div>
          <label className="text-xs text-slate-500 uppercase tracking-widest mb-2 block">
            Precio por acción
          </label>
          <div
            className={cn(
              "flex items-center gap-2 bg-slate-800 rounded-xl px-4 py-3 border-2 transition-colors",
              isBuy ? "border-slate-700 focus-within:border-emerald-500" : "border-slate-700 focus-within:border-red-500"
            )}
          >
            <span className="text-slate-400 font-semibold">$</span>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
              value={form.price}
              onChange={(e) => setField("price", e.target.value)}
              className="flex-1 bg-transparent text-lg font-bold text-slate-100 placeholder-slate-600 outline-none tabular-nums"
            />
            <span className="text-xs text-slate-500">USD</span>
          </div>
        </div>

        {/* Quantity */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs text-slate-500 uppercase tracking-widest">
              Cantidad
            </label>
            {maxAffordable !== null && isBuy && (
              <button
                onClick={() => setField("quantity", String(maxAffordable))}
                className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                Máx: {maxAffordable}
              </button>
            )}
          </div>
          <div
            className={cn(
              "flex items-center gap-2 bg-slate-800 rounded-xl px-4 py-3 border-2 transition-colors",
              isBuy ? "border-slate-700 focus-within:border-emerald-500" : "border-slate-700 focus-within:border-red-500"
            )}
          >
            <input
              type="number"
              min="1"
              step="1"
              placeholder="0"
              value={form.quantity}
              onChange={(e) => setField("quantity", e.target.value)}
              className="flex-1 bg-transparent text-lg font-bold text-slate-100 placeholder-slate-600 outline-none tabular-nums"
            />
            <span className="text-xs text-slate-500">acciones</span>
          </div>
          <div className="flex gap-2 mt-2">
            {QUICK_QTY.map((q) => (
              <button
                key={q}
                onClick={() => setField("quantity", String(q))}
                className={cn(
                  "flex-1 text-xs font-semibold py-1.5 rounded-lg border transition-all",
                  form.quantity === String(q)
                    ? isBuy
                      ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                      : "bg-red-500/20 border-red-500/50 text-red-400"
                    : "bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-300"
                )}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Order summary */}
        {total > 0 && (
          <div className={cn(
            "rounded-xl p-4 flex flex-col gap-2 text-sm border",
            isBuy ? "bg-emerald-500/5 border-emerald-500/20" : "bg-red-500/5 border-red-500/20"
          )}>
            <div className="flex justify-between text-xs text-slate-500">
              <span>{form.quantity} acción{Number(form.quantity) !== 1 ? "es" : ""} × {formatCurrency(Number(form.price))}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400 font-medium">Total estimado</span>
              <span className={cn("font-bold text-lg tabular-nums", isBuy ? "text-emerald-400" : "text-red-400")}>
                {formatCurrency(total)}
              </span>
            </div>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={submit}
          disabled={loading || !form.ticker || !form.quantity || !form.price}
          className={cn(
            "w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all",
            "disabled:opacity-40 disabled:cursor-not-allowed",
            isBuy
              ? "bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/20"
              : "bg-red-500 hover:bg-red-400 text-white shadow-lg shadow-red-500/20"
          )}
        >
          {loading && (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          )}
          {isBuy
            ? `Comprar${form.ticker ? ` ${form.ticker}` : ""}`
            : `Vender${form.ticker ? ` ${form.ticker}` : ""}`}
        </button>
      </div>
    </div>
  );
}

"use client";

import { useMovements } from "@/hooks/useMovements";
import { Badge } from "@/components/atoms/Badge";
import { Skeleton } from "@/components/atoms/Skeleton";
import { SectionHeader } from "@/components/molecules/SectionHeader";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ArrowDownLeft, ArrowUpRight, TrendingUp, TrendingDown } from "lucide-react";

const USER_ID = "user1";

export function MovementsTable() {
  const { data: movements, isLoading } = useMovements(USER_ID);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <SectionHeader
        title="Últimos movimientos"
        description="Depósitos, retiros y órdenes recientes"
      />

      {isLoading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      )}

      {!isLoading && movements?.length === 0 && (
        <p className="text-slate-500 text-sm text-center py-8">Sin movimientos registrados</p>
      )}

      {!isLoading && movements && movements.length > 0 && (
        <div className="flex flex-col divide-y divide-slate-800">
          {movements.map((mv) => {
            const isPositive = mv.amount >= 0;
            return (
              <div key={mv.id} className="flex items-center gap-4 py-3">
                <div
                  className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center ${
                    isPositive ? "bg-emerald-500/10" : "bg-red-500/10"
                  }`}
                >
                  {mv.type === "transaction" ? (
                    isPositive ? (
                      <ArrowDownLeft size={16} className="text-emerald-400" />
                    ) : (
                      <ArrowUpRight size={16} className="text-red-400" />
                    )
                  ) : isPositive ? (
                    <TrendingUp size={16} className="text-emerald-400" />
                  ) : (
                    <TrendingDown size={16} className="text-red-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{mv.description}</p>
                  <p className="text-xs text-slate-500">{formatDate(mv.date)}</p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold tabular-nums ${
                      isPositive ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {isPositive ? "+" : ""}
                    {formatCurrency(mv.amount)}
                  </p>
                  <Badge variant={mv.type === "transaction" ? "blue" : "yellow"}>
                    {mv.type === "transaction" ? "TX" : "Orden"}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

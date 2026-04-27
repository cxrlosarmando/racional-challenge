"use client";

import { usePortfolioSummary } from "@/hooks/usePortfolioSummary";
import { StatCard } from "@/components/molecules/StatCard";
import { formatCurrency } from "@/lib/utils";
import { Wallet, TrendingUp, ArrowDownLeft, ArrowUpRight } from "lucide-react";

const USER_ID = "user1";

export function PortfolioStats() {
  const { data, isLoading } = usePortfolioSummary(USER_ID);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        label="Saldo disponible"
        value={formatCurrency(data?.cashBalance ?? 0)}
        sub="Efectivo en cuenta"
        icon={<Wallet size={16} />}
        loading={isLoading}
      />
      <StatCard
        label="Total invertido"
        value={formatCurrency(data?.totalInvested ?? 0)}
        sub="En acciones"
        trend="up"
        icon={<TrendingUp size={16} />}
        loading={isLoading}
      />
      <StatCard
        label="Total depositado"
        value={formatCurrency(data?.totalDeposited ?? 0)}
        sub="Histórico"
        trend="up"
        icon={<ArrowDownLeft size={16} />}
        loading={isLoading}
      />
      <StatCard
        label="Total retirado"
        value={formatCurrency(data?.totalWithdrawn ?? 0)}
        sub="Histórico"
        trend="down"
        icon={<ArrowUpRight size={16} />}
        loading={isLoading}
      />
    </div>
  );
}

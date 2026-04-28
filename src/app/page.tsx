"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { DashboardTemplate } from "@/components/templates/DashboardTemplate";
import { PortfolioStats } from "@/components/organisms/PortfolioStats";
import { EvolutionChart } from "@/components/organisms/EvolutionChart";
import { MovementsTable } from "@/components/organisms/MovementsTable";
import { TransactionForm } from "@/components/organisms/TransactionForm";
import { OrderForm } from "@/components/organisms/OrderForm";
import { EditPortfolioModal } from "@/components/organisms/EditPortfolioModal";
import { usePortfolioSummary } from "@/hooks/usePortfolioSummary";

const USER_ID = "user1";

export default function Home() {
  const [editPortfolio, setEditPortfolio] = useState(false);
  const { data: summary } = usePortfolioSummary(USER_ID);

  return (
    <DashboardTemplate>
      <section className="mb-8">
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-bold text-slate-100">
            {summary?.portfolio.name ?? "Mi portafolio"}
          </h1>
          <button
            onClick={() => setEditPortfolio(true)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-300 hover:bg-slate-800 transition-colors"
            title="Editar portafolio"
          >
            <Pencil size={13} />
          </button>
        </div>
        {summary?.portfolio.description && (
          <p className="text-sm text-slate-500 mb-1">{summary.portfolio.description}</p>
        )}
        <p className="text-xs text-slate-600 mb-6">Usuario: {USER_ID}</p>
        <PortfolioStats />
      </section>

      <section className="mb-8">
        <EvolutionChart />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="flex flex-col gap-6">
          <TransactionForm />
          <OrderForm />
        </div>
        <div className="lg:col-span-2">
          <MovementsTable />
        </div>
      </section>

      <EditPortfolioModal
        open={editPortfolio}
        onClose={() => setEditPortfolio(false)}
        userId={USER_ID}
      />
    </DashboardTemplate>
  );
}

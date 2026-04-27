import { DashboardTemplate } from "@/components/templates/DashboardTemplate";
import { PortfolioStats } from "@/components/organisms/PortfolioStats";
import { EvolutionChart } from "@/components/organisms/EvolutionChart";
import { MovementsTable } from "@/components/organisms/MovementsTable";
import { TransactionForm } from "@/components/organisms/TransactionForm";
import { OrderForm } from "@/components/organisms/OrderForm";

export default function Home() {
  return (
    <DashboardTemplate>
      <section className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100 mb-1">Mi portafolio</h1>
        <p className="text-sm text-slate-500 mb-6">Usuario: user1</p>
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
    </DashboardTemplate>
  );
}

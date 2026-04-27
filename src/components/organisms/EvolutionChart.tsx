"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { useInvestmentEvolution } from "@/hooks/useInvestmentEvolution";
import { LiveIndicator } from "@/components/molecules/LiveIndicator";
import { Skeleton } from "@/components/atoms/Skeleton";
import { formatCurrency, formatShortDate } from "@/lib/utils";

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const isPositive = d.dailyReturn >= 0;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 shadow-2xl min-w-[180px]">
      <p className="text-xs text-slate-400 mb-2">{label}</p>
      <p className="text-base font-bold text-slate-100">
        {formatCurrency(d.portfolioValue)}
      </p>
      <div className="mt-1.5 flex flex-col gap-1">
        <div className="flex justify-between text-xs">
          <span className="text-slate-500">Retorno diario</span>
          <span className={isPositive ? "text-emerald-400" : "text-red-400"}>
            {isPositive ? "+" : ""}
            {(d.dailyReturn * 100).toFixed(3)}%
          </span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-slate-500">Aportaciones</span>
          <span className="text-slate-300">{formatCurrency(d.contributions)}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-slate-500">Índice</span>
          <span className="text-slate-300">{d.portfolioIndex.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

function formatYAxis(v: number) {
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `$${(v / 1_000).toFixed(0)}k`;
  return `$${v}`;
}

// Show only every Nth label to avoid clutter depending on data size
function tickFormatter(points: number) {
  if (points > 500) return 60;
  if (points > 200) return 30;
  if (points > 100) return 14;
  return 7;
}

export function EvolutionChart() {
  const { data, loading, error } = useInvestmentEvolution();

  const firstValue = data[0]?.portfolioValue ?? 0;
  const lastValue = data[data.length - 1]?.portfolioValue ?? 0;
  const change = lastValue - firstValue;
  const changePct = firstValue ? ((change / firstValue) * 100).toFixed(2) : "0.00";
  const isPositive = change >= 0;

  const stride = tickFormatter(data.length);
  const chartData = data.map((p, i) => ({
    ...p,
    label: i % stride === 0 ? formatShortDate(p.date) : "",
    fullDate: formatShortDate(p.date),
  }));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">
            Evolución del portafolio
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {data.length > 0
              ? `${formatShortDate(data[0].date)} → ${formatShortDate(data[data.length - 1].date)} · ${data.length} puntos`
              : "Conectando a Firestore..."}
          </p>
        </div>
        <LiveIndicator />
      </div>

      {!loading && data.length > 0 && (
        <div className="flex items-center gap-4 mb-6">
          <span className="text-3xl font-bold tabular-nums text-slate-100">
            {formatCurrency(lastValue)}
          </span>
          <span
            className={`text-sm font-semibold px-2.5 py-1 rounded-full ${
              isPositive
                ? "bg-emerald-500/15 text-emerald-400"
                : "bg-red-500/15 text-red-400"
            }`}
          >
            {isPositive ? "+" : ""}
            {changePct}% total
          </span>
        </div>
      )}

      {loading && <Skeleton className="h-72 w-full mt-4" />}

      {error && (
        <div className="h-72 flex items-center justify-center text-slate-500 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <div className="h-72 flex items-center justify-center text-slate-500 text-sm">
          Sin datos disponibles
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData} margin={{ top: 4, right: 4, left: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval={0}
            />
            <YAxis
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatYAxis}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={firstValue}
              stroke="#334155"
              strokeDasharray="4 4"
            />
            <Area
              type="monotone"
              dataKey="portfolioValue"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#grad)"
              dot={false}
              activeDot={{ r: 5, fill: "#10b981", stroke: "#0f172a", strokeWidth: 2 }}
              isAnimationActive={data.length < 500}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

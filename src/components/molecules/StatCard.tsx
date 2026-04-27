import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/atoms/Skeleton";

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  trend?: "up" | "down" | "neutral";
  icon?: React.ReactNode;
  loading?: boolean;
  className?: string;
}

export function StatCard({ label, value, sub, trend, icon, loading, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-2",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-widest">{label}</span>
        {icon && <span className="text-slate-600">{icon}</span>}
      </div>
      {loading ? (
        <>
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-20" />
        </>
      ) : (
        <>
          <span
            className={cn("text-2xl font-bold tabular-nums", {
              "text-emerald-400": trend === "up",
              "text-red-400": trend === "down",
              "text-slate-100": !trend || trend === "neutral",
            })}
          >
            {value}
          </span>
          {sub && <span className="text-xs text-slate-500">{sub}</span>}
        </>
      )}
    </div>
  );
}

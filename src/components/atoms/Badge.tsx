import { cn } from "@/lib/utils";

interface BadgeProps {
  variant?: "green" | "red" | "blue" | "yellow" | "gray";
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = "gray", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold",
        {
          green: "bg-emerald-500/15 text-emerald-400",
          red: "bg-red-500/15 text-red-400",
          blue: "bg-blue-500/15 text-blue-400",
          yellow: "bg-yellow-500/15 text-yellow-400",
          gray: "bg-slate-500/15 text-slate-400",
        }[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

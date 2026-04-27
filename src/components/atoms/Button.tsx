import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed",
        {
          primary:
            "bg-emerald-500 hover:bg-emerald-400 text-white focus:ring-emerald-500",
          secondary:
            "bg-slate-700 hover:bg-slate-600 text-slate-100 focus:ring-slate-500",
          ghost:
            "bg-transparent hover:bg-slate-800 text-slate-300 focus:ring-slate-500",
          danger:
            "bg-red-600 hover:bg-red-500 text-white focus:ring-red-500",
        }[variant],
        {
          sm: "text-xs px-3 py-1.5 gap-1.5",
          md: "text-sm px-4 py-2 gap-2",
          lg: "text-base px-6 py-3 gap-2",
        }[size],
        className
      )}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}

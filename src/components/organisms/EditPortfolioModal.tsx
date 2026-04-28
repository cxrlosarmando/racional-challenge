"use client";

import { Modal } from "@/components/atoms/Modal";
import { usePortfolioSummary } from "@/hooks/usePortfolioSummary";
import { useEditPortfolioForm } from "@/hooks/useEditPortfolioForm";
import { Briefcase, FileText, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

interface EditPortfolioModalProps {
  open: boolean;
  onClose: () => void;
  userId: string;
}

const CURRENCIES = ["USD", "CLP", "EUR", "BRL"];

export function EditPortfolioModal({ open, onClose, userId }: EditPortfolioModalProps) {
  const { data: summary } = usePortfolioSummary(userId);
  const { form, setField, submit, loading } = useEditPortfolioForm(
    summary?.portfolio,
    userId,
    onClose
  );

  return (
    <Modal open={open} onClose={onClose} title="Editar portafolio">
      <div className="flex flex-col gap-5">

        {/* Nombre */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-widest">
            Nombre del portafolio
          </label>
          <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus-within:border-emerald-500 transition-colors">
            <Briefcase size={15} className="text-slate-500 flex-shrink-0" />
            <input
              type="text"
              placeholder="Mi portafolio"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-600 outline-none"
            />
          </div>
        </div>

        {/* Descripción */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-widest">
            Descripción
          </label>
          <div className="flex items-start gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus-within:border-emerald-500 transition-colors">
            <FileText size={15} className="text-slate-500 flex-shrink-0 mt-0.5" />
            <textarea
              rows={3}
              placeholder="Describe tu estrategia de inversión..."
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-600 outline-none resize-none"
            />
          </div>
        </div>

        {/* Moneda */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-500 uppercase tracking-widest">
            Moneda base
          </label>
          <div className="grid grid-cols-4 gap-2">
            {CURRENCIES.map((c) => (
              <button
                key={c}
                onClick={() => setField("currency", c)}
                className={cn(
                  "py-2.5 rounded-xl text-sm font-semibold border transition-all",
                  form.currency === c
                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                    : "bg-slate-800 border-slate-700 text-slate-500 hover:text-slate-300 hover:border-slate-600"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Preview */}
        {form.name && (
          <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl px-4 py-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
              <Briefcase size={14} className="text-emerald-400" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-100 truncate">{form.name}</p>
              {form.description && (
                <p className="text-xs text-slate-500 truncate">{form.description}</p>
              )}
            </div>
            <span className="ml-auto text-xs font-bold text-slate-400 bg-slate-700 px-2 py-1 rounded-lg">
              {form.currency}
            </span>
          </div>
        )}

        <div className="flex gap-3 pt-1">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400 bg-slate-800 hover:bg-slate-700 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={submit}
            disabled={loading}
            className={cn(
              "flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-all",
              "bg-emerald-500 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20",
              "disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            )}
          >
            {loading && (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            Guardar cambios
          </button>
        </div>
      </div>
    </Modal>
  );
}

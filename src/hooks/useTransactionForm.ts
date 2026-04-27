import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { TransactionType } from "@/types";

interface FormState {
  type: TransactionType;
  amount: string;
  date: string;
  description: string;
}

export function useTransactionForm(userId: string, portfolioId: string) {
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormState>({
    type: "deposit",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    description: "",
  });

  const setField = (field: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const submit = async () => {
    if (!form.amount || isNaN(Number(form.amount))) {
      toast.error("Ingresa un monto válido");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          portfolioId,
          type: form.type,
          amount: Number(form.amount),
          date: form.date,
          description: form.description,
        }),
      });
      if (!res.ok) throw new Error("Error al registrar");
      toast.success(form.type === "deposit" ? "Depósito registrado" : "Retiro registrado");
      setForm({ type: "deposit", amount: "", date: new Date().toISOString().split("T")[0], description: "" });
      qc.invalidateQueries({ queryKey: ["portfolio-summary", userId] });
      qc.invalidateQueries({ queryKey: ["movements", userId] });
    } catch {
      toast.error("Error al procesar la operación");
    } finally {
      setLoading(false);
    }
  };

  return { form, setField, submit, loading };
}

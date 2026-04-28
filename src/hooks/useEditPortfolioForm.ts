import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { Portfolio } from "@/types";

export function useEditPortfolioForm(portfolio: Portfolio | undefined, userId: string, onClose: () => void) {
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", currency: "USD" });

  useEffect(() => {
    if (portfolio) {
      setForm({
        name: portfolio.name,
        description: portfolio.description ?? "",
        currency: portfolio.currency,
      });
    }
  }, [portfolio]);

  const setField = (field: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const submit = async () => {
    if (!form.name.trim()) {
      toast.error("El nombre es obligatorio");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/portfolio/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast.success("Portafolio actualizado");
      qc.invalidateQueries({ queryKey: ["portfolio-summary", userId] });
      onClose();
    } catch {
      toast.error("Error al actualizar el portafolio");
    } finally {
      setLoading(false);
    }
  };

  return { form, setField, submit, loading };
}

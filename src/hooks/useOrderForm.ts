import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { OrderSide } from "@/types";

interface FormState {
  side: OrderSide;
  ticker: string;
  quantity: string;
  price: string;
  date: string;
}

export function useOrderForm(userId: string, portfolioId: string) {
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormState>({
    side: "buy",
    ticker: "",
    quantity: "",
    price: "",
    date: new Date().toISOString().split("T")[0],
  });

  const setField = (field: keyof FormState, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const submit = async () => {
    if (!form.ticker || !form.quantity || !form.price) {
      toast.error("Completa todos los campos");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          portfolioId,
          side: form.side,
          ticker: form.ticker.toUpperCase(),
          quantity: Number(form.quantity),
          price: Number(form.price),
          date: form.date,
        }),
      });
      if (!res.ok) throw new Error("Error al registrar orden");
      toast.success(form.side === "buy" ? `Compra de ${form.ticker.toUpperCase()} registrada` : `Venta de ${form.ticker.toUpperCase()} registrada`);
      setForm({ side: "buy", ticker: "", quantity: "", price: "", date: new Date().toISOString().split("T")[0] });
      qc.invalidateQueries({ queryKey: ["portfolio-summary", userId] });
      qc.invalidateQueries({ queryKey: ["movements", userId] });
    } catch {
      toast.error("Error al procesar la orden");
    } finally {
      setLoading(false);
    }
  };

  return { form, setField, submit, loading };
}

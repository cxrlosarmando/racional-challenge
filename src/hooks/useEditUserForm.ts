import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { User } from "@/types";

export function useEditUserForm(user: User | undefined, onClose: () => void) {
  const qc = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, email: user.email, phone: user.phone ?? "" });
    }
  }, [user]);

  const setField = (field: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const submit = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Nombre y email son obligatorios");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${user?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast.success("Perfil actualizado");
      qc.invalidateQueries({ queryKey: ["user", user?.id] });
      onClose();
    } catch {
      toast.error("Error al actualizar el perfil");
    } finally {
      setLoading(false);
    }
  };

  return { form, setField, submit, loading };
}

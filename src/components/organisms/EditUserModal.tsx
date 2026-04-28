"use client";

import { Modal } from "@/components/atoms/Modal";
import { useUser } from "@/hooks/useUser";
import { useEditUserForm } from "@/hooks/useEditUserForm";
import { User, Mail, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

interface EditUserModalProps {
  open: boolean;
  onClose: () => void;
  userId: string;
}

function Field({
  label,
  icon,
  type = "text",
  placeholder,
  value,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-slate-500 uppercase tracking-widest">
        {label}
      </label>
      <div className="flex items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 focus-within:border-emerald-500 transition-colors">
        <span className="text-slate-500 flex-shrink-0">{icon}</span>
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-600 outline-none"
        />
      </div>
    </div>
  );
}

export function EditUserModal({ open, onClose, userId }: EditUserModalProps) {
  const { data: user } = useUser(userId);
  const { form, setField, submit, loading } = useEditUserForm(user, onClose);

  return (
    <Modal open={open} onClose={onClose} title="Editar perfil">
      <div className="flex flex-col gap-5">
        {/* Avatar placeholder */}
        <div className="flex items-center gap-4 pb-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <span className="text-xl font-bold text-emerald-400">
              {form.name ? form.name[0].toUpperCase() : "U"}
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">{form.name || "Sin nombre"}</p>
            <p className="text-xs text-slate-500">{userId}</p>
          </div>
        </div>

        <Field
          label="Nombre completo"
          icon={<User size={15} />}
          placeholder="Tu nombre"
          value={form.name}
          onChange={(v) => setField("name", v)}
        />
        <Field
          label="Email"
          icon={<Mail size={15} />}
          type="email"
          placeholder="correo@ejemplo.com"
          value={form.email}
          onChange={(v) => setField("email", v)}
        />
        <Field
          label="Teléfono"
          icon={<Phone size={15} />}
          type="tel"
          placeholder="+56 9 1234 5678"
          value={form.phone}
          onChange={(v) => setField("phone", v)}
        />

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

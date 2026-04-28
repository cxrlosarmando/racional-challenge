"use client";

import { useState } from "react";
import { TrendingUp, Settings } from "lucide-react";
import { EditUserModal } from "@/components/organisms/EditUserModal";

const USER_ID = "user1";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <TrendingUp size={16} className="text-white" />
            </div>
            <span className="font-bold text-slate-100 text-lg tracking-tight">Racional</span>
          </div>

          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-slate-800 transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-sm font-bold text-emerald-400">
              U
            </div>
            <span className="text-sm text-slate-400 group-hover:text-slate-200 transition-colors hidden sm:block">
              user1
            </span>
            <Settings size={14} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
          </button>
        </div>
      </header>

      <EditUserModal open={open} onClose={() => setOpen(false)} userId={USER_ID} />
    </>
  );
}

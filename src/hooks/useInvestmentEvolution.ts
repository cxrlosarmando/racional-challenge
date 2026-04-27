"use client";

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { EvolutionPoint } from "@/types";

interface UseInvestmentEvolutionResult {
  data: EvolutionPoint[];
  loading: boolean;
  error: string | null;
}

export function useInvestmentEvolution(): UseInvestmentEvolutionResult {
  const [data, setData] = useState<EvolutionPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ref = doc(db, "investmentEvolutions", "user1");

    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) {
          setError("Documento no encontrado");
          setLoading(false);
          return;
        }

        const raw = snap.data();
        // The document has an "array" field with evolution points
        const points: EvolutionPoint[] = (raw.array ?? []).map((item: any) => ({
          // Firestore Timestamps have .toDate(), plain strings come through as-is
          date:
            item.date?.toDate
              ? item.date.toDate().toISOString()
              : String(item.date),
          portfolioValue: Number(item.portfolioValue ?? 0),
          portfolioIndex: Number(item.portfolioIndex ?? 0),
          dailyReturn: Number(item.dailyReturn ?? 0),
          contributions: Number(item.contributions ?? 0),
        }));

        setData(points);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  return { data, loading, error };
}

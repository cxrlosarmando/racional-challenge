import { useQuery } from "@tanstack/react-query";
import type { PortfolioSummary } from "@/types";

async function fetchSummary(userId: string): Promise<PortfolioSummary> {
  const res = await fetch(`/api/portfolio/${userId}/summary`);
  if (!res.ok) throw new Error("Failed to fetch portfolio summary");
  return res.json();
}

export function usePortfolioSummary(userId: string) {
  return useQuery({
    queryKey: ["portfolio-summary", userId],
    queryFn: () => fetchSummary(userId),
    enabled: !!userId,
  });
}

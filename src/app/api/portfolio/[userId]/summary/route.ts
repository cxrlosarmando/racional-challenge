import { NextRequest, NextResponse } from "next/server";
import { getPortfolioSummary } from "@/services/firestore";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  const summary = await getPortfolioSummary(userId);
  if (!summary) return NextResponse.json({ error: "Portfolio not found" }, { status: 404 });
  return NextResponse.json(summary);
}

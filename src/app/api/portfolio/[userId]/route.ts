import { NextRequest, NextResponse } from "next/server";
import { getPortfolio, updatePortfolio, createPortfolio } from "@/services/firestore";
import { updatePortfolioSchema } from "@/schemas";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  const portfolio = await getPortfolio(userId);
  if (!portfolio) return NextResponse.json({ error: "Portfolio not found" }, { status: 404 });
  return NextResponse.json(portfolio);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  const { userId } = await params;
  const body = await req.json();
  const parsed = updatePortfolioSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const portfolio = await getPortfolio(userId);
  if (!portfolio) return NextResponse.json({ error: "Portfolio not found" }, { status: 404 });
  await updatePortfolio(portfolio.id, parsed.data);
  return NextResponse.json({ success: true });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const portfolioId = await createPortfolio(body);
  return NextResponse.json({ id: portfolioId }, { status: 201 });
}

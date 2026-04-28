import { NextResponse } from "next/server";
import { seedUser1 } from "@/services/firestore";

export async function POST() {
  const result = await seedUser1();
  return NextResponse.json(result);
}

export async function GET() {
  const result = await seedUser1();
  return NextResponse.json(result);
}

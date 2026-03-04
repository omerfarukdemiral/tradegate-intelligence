import { NextResponse } from "next/server";
import { getCountryEconomicData } from "@/lib/api/world-bank";
import { cached, TTL } from "@/lib/cache";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  if (!code || code.length !== 2) {
    return NextResponse.json(
      { error: "Geçerli bir ülke kodu giriniz (ISO 3166-1 alpha-2)" },
      { status: 400 }
    );
  }

  const upper = code.toUpperCase();
  const data = await cached(`economic:${upper}`, TTL.MEDIUM, () =>
    getCountryEconomicData(upper)
  );

  return NextResponse.json(data);
}

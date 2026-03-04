import { NextResponse } from "next/server";
import { getCountryByCode } from "@/lib/api/rest-countries";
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
  const country = await cached(`country:${upper}`, TTL.LONG, () =>
    getCountryByCode(upper)
  );

  if (!country) {
    return NextResponse.json(
      { error: "Ülke bulunamadı" },
      { status: 404 }
    );
  }

  return NextResponse.json(country);
}

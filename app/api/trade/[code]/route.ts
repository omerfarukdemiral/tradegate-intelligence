import { NextResponse } from "next/server";
import { getTradeData } from "@/lib/api/comtrade";
import { cached, TTL } from "@/lib/cache";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  if (!code || code.length !== 2) {
    return NextResponse.json(
      { error: "Geçerli bir ülke kodu giriniz" },
      { status: 400 }
    );
  }

  const upper = code.toUpperCase();
  const data = await cached(`trade:${upper}`, TTL.MEDIUM, () =>
    getTradeData(upper)
  );

  if (!data) {
    return NextResponse.json(
      { error: "Ticaret verisi alınamadı" },
      { status: 502 }
    );
  }

  return NextResponse.json(data);
}

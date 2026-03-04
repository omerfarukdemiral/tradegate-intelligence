import { NextResponse } from "next/server";
import { getLatestRates, getHistoricalRates } from "@/lib/api/frankfurter";
import { cached, TTL } from "@/lib/cache";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const base = searchParams.get("base") || "EUR";
  const symbols = searchParams.get("symbols") || "TRY,USD,GBP";
  const date = searchParams.get("date"); // optional: "2026-02-25" format

  const symbolList = symbols.split(",");
  const data = date
    ? await cached(`currency:${base}:${symbols}:${date}`, TTL.LONG, () =>
        getHistoricalRates(date, base, symbolList)
      )
    : await cached(`currency:${base}:${symbols}:latest`, TTL.SHORT, () =>
        getLatestRates(base, symbolList)
      );

  if (!data) {
    return NextResponse.json(
      { error: "Döviz verileri alınamadı" },
      { status: 502 }
    );
  }

  return NextResponse.json({
    base: data.base,
    date: data.date,
    rates: data.rates,
  });
}

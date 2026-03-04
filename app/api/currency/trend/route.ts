import { NextResponse } from "next/server";
import { getCurrencyTrend, getCurrencyChange } from "@/lib/api/frankfurter";
import { cached, TTL } from "@/lib/cache";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const base = searchParams.get("base") || "EUR";
  const target = searchParams.get("target") || "TRY";
  const days = parseInt(searchParams.get("days") || "30");

  const [trend, change7d, change30d] = await Promise.all([
    cached(`trend:${base}:${target}:${days}`, TTL.SHORT, () =>
      getCurrencyTrend(base, target, days)
    ),
    cached(`change:${base}:${target}:7`, TTL.SHORT, () =>
      getCurrencyChange(base, target, 7)
    ),
    cached(`change:${base}:${target}:30`, TTL.SHORT, () =>
      getCurrencyChange(base, target, 30)
    ),
  ]);

  if (trend.length === 0) {
    return NextResponse.json(
      { error: "Döviz trend verileri alınamadı" },
      { status: 502 }
    );
  }

  const currentRate = trend[trend.length - 1]?.rate ?? 0;

  return NextResponse.json({
    base,
    target,
    pair: `${base}/${target}`,
    currentRate: Math.round(currentRate * 10000) / 10000,
    change7d: change7d?.changeFormatted ?? "N/A",
    change30d: change30d?.changeFormatted ?? "N/A",
    trend,
  });
}

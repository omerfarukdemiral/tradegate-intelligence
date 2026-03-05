"use client";

import { useState, useEffect } from "react";
import { Activity, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { LineChart, Line, ResponsiveContainer } from "recharts";

interface RateData {
  pair: string;
  symbol: string;
  rate: number;
  trend: { date: string; value: number }[];
  positive: boolean;
}

const CURRENCIES = [
  { symbol: "EUR", label: "EUR/TRY" },
  { symbol: "USD", label: "USD/TRY" },
  { symbol: "GBP", label: "GBP/TRY" },
  { symbol: "CNY", label: "CNY/TRY" },
];

export function MarketPulse() {
  const { user } = useAuth();
  const [rates, setRates] = useState<RateData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    async function fetchData() {
      try {
        // Fetch current rates
        const rateRes = await fetch(
          "/api/currency?base=TRY&symbols=EUR,USD,GBP,CNY"
        );
        const rateJson = rateRes.ok ? await rateRes.json() : null;

        // Fetch all trend lines in parallel
        const trendResults = await Promise.allSettled(
          CURRENCIES.map((c) =>
            fetch(`/api/currency/trend?from=${c.symbol}&to=TRY&days=7`).then(
              (r) => (r.ok ? r.json() : null)
            )
          )
        );

        const parsed: RateData[] = CURRENCIES.map((c, i) => {
          // Current rate: API returns TRY-based (e.g., EUR: 0.027), invert it
          let currentRate = 0;
          if (rateJson?.rates?.[c.symbol]) {
            const raw = rateJson.rates[c.symbol];
            currentRate = raw > 0 ? Math.round((1 / raw) * 100) / 100 : 0;
          }

          // Trend data: API returns { rates: { "2025-01-01": { TRY: 37.5 }, ... } }
          // These are already FROM_CURRENCY -> TRY, no inversion needed
          let trend: { date: string; value: number }[] = [];
          const trendResult = trendResults[i];
          if (trendResult.status === "fulfilled" && trendResult.value?.rates) {
            const ratesObj = trendResult.value.rates as Record<
              string,
              Record<string, number>
            >;
            trend = Object.entries(ratesObj)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([date, vals]) => ({
                date,
                value: vals.TRY ?? vals[Object.keys(vals)[0]] ?? 0,
              }));
          }

          // Determine if trend is positive (last > first means currency strengthening against TRY, which is "negative" for exporters)
          const isPositive =
            trend.length >= 2
              ? trend[trend.length - 1].value <= trend[0].value
              : true;

          return {
            pair: c.label,
            symbol: c.symbol,
            rate: currentRate,
            trend,
            positive: isPositive,
          };
        });

        setRates(parsed);
      } catch {
        // On total failure, set empty rates with N/A values
        setRates(
          CURRENCIES.map((c) => ({
            pair: c.label,
            symbol: c.symbol,
            rate: 0,
            trend: [],
            positive: true,
          }))
        );
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [user]);

  if (!user) return null;

  if (loading) {
    return (
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="size-5 animate-spin text-tg-mist/60" />
          <span className="ml-2 text-sm text-tg-mist/60">
            Pazar verileri yükleniyor...
          </span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-white/[0.06] bg-tg-slate/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-tg-cloud">
          <Activity className="size-4 text-tg-emerald" />
          Pazar Nabzı
        </CardTitle>
        <p className="text-xs text-tg-mist/60">
          Türkiye ihracat ekonomisi anlık göstergeler
        </p>
      </CardHeader>

      <CardContent className="space-y-4 pt-0">
        {/* Rate Grid */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {rates.map((r) => (
            <div
              key={r.symbol}
              className="rounded-lg border border-white/[0.04] bg-white/[0.015] px-3 py-2.5"
            >
              <span className="text-[10px] font-medium tracking-wider text-tg-mist/60 uppercase">
                {r.pair}
              </span>
              <div className="mt-1 flex items-end justify-between gap-1">
                <span className="font-serif text-lg font-semibold text-tg-cloud leading-none">
                  {r.rate > 0 ? r.rate.toFixed(2) : "N/A"}
                </span>
                {r.trend.length > 1 && (
                  <div className="h-[30px] w-[80px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={r.trend}>
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke={r.positive ? "#10B981" : "#F43F5E"}
                          strokeWidth={1.5}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Indicators */}
        <div className="flex items-center gap-3 border-t border-white/[0.04] pt-3">
          <div className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] font-medium text-tg-mist/50 uppercase tracking-wider">
              İhracat Endeksi
            </span>
            <Badge className="border-transparent bg-tg-emerald/15 text-tg-emerald text-[11px] font-semibold">
              Stabil
            </Badge>
          </div>
          <div className="h-6 w-px bg-white/[0.06]" />
          <div className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] font-medium text-tg-mist/50 uppercase tracking-wider">
              Dış Talep
            </span>
            <Badge className="border-transparent bg-tg-amber/15 text-tg-amber text-[11px] font-semibold">
              Orta
            </Badge>
          </div>
          <div className="h-6 w-px bg-white/[0.06]" />
          <div className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[10px] font-medium text-tg-mist/50 uppercase tracking-wider">
              Rekabet Gücü
            </span>
            <Badge className="border-transparent bg-tg-sky/15 text-tg-sky text-[11px] font-semibold">
              Güçlü
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

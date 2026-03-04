"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface TrendPoint {
  date: string;
  rate: number;
}

interface CurrencyTrendData {
  pair: string;
  currentRate: number;
  change7d: string;
  change30d: string;
  trend: TrendPoint[];
}

interface CurrencyChartProps {
  base: string;
  target: string;
  days?: number;
}

export function CurrencyChart({
  base,
  target,
  days = 30,
}: CurrencyChartProps) {
  const [data, setData] = useState<CurrencyTrendData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTrend() {
      try {
        const res = await fetch(
          `/api/currency/trend?base=${base}&target=${target}&days=${days}`
        );
        if (res.ok) {
          setData(await res.json());
        }
      } catch {
        // Hata durumunda loading kalır
      } finally {
        setLoading(false);
      }
    }
    fetchTrend();
  }, [base, target, days]);

  if (loading) {
    return (
      <div className="flex h-[200px] items-center justify-center rounded-lg border border-white/[0.04] bg-white/[0.015]">
        <div className="size-5 animate-spin rounded-full border-2 border-tg-emerald/30 border-t-tg-emerald" />
      </div>
    );
  }

  if (!data || data.trend.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center rounded-lg border border-white/[0.04] bg-white/[0.015]">
        <span className="text-sm text-tg-mist/50">
          Döviz trendi yüklenemedi
        </span>
      </div>
    );
  }

  const formattedData = data.trend.map((point) => ({
    date: new Date(point.date).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
    }),
    rate: point.rate,
    fullDate: point.date,
  }));

  const rates = data.trend.map((p) => p.rate);
  const minRate = Math.min(...rates);
  const maxRate = Math.max(...rates);
  const padding = (maxRate - minRate) * 0.1 || 0.01;

  return (
    <div>
      {/* Stats row */}
      <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="text-center">
          <div className="font-serif text-lg font-semibold text-tg-snow">
            {data.currentRate.toFixed(4)}
          </div>
          <div className="text-[11px] text-tg-mist">Güncel Kur</div>
        </div>
        <div className="text-center">
          <div
            className={`font-serif text-lg font-semibold ${
              data.change7d.startsWith("+")
                ? "text-tg-emerald"
                : data.change7d.startsWith("-")
                ? "text-tg-rose"
                : "text-tg-snow"
            }`}
          >
            {data.change7d}
          </div>
          <div className="text-[11px] text-tg-mist">7g Değişim</div>
        </div>
        <div className="text-center">
          <div
            className={`font-serif text-lg font-semibold ${
              data.change30d.startsWith("+")
                ? "text-tg-emerald"
                : data.change30d.startsWith("-")
                ? "text-tg-rose"
                : "text-tg-snow"
            }`}
          >
            {data.change30d}
          </div>
          <div className="text-[11px] text-tg-mist">30g Değişim</div>
        </div>
        <div className="text-center">
          <div className="font-serif text-lg font-semibold text-tg-snow">
            {data.pair}
          </div>
          <div className="text-[11px] text-tg-mist">Parite</div>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-4">
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={formattedData}>
            <defs>
              <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fill: "#94A3B8", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={40}
            />
            <YAxis
              domain={[minRate - padding, maxRate + padding]}
              tick={{ fill: "#94A3B8", fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={55}
              tickFormatter={(v: number) => v.toFixed(2)}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 8,
                fontSize: 12,
                color: "#E2E8F0",
              }}
              labelStyle={{ color: "#94A3B8" }}
              formatter={(value) => [Number(value).toFixed(4), data.pair]}
            />
            <Area
              type="monotone"
              dataKey="rate"
              stroke="#10B981"
              strokeWidth={2}
              fill="url(#chartGrad)"
              dot={false}
              activeDot={{
                r: 4,
                fill: "#10B981",
                stroke: "#0A0F1C",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

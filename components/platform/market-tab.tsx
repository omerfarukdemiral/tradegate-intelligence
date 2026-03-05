"use client";

import { useEffect, useState, useCallback } from "react";
import {
  TrendingUp,
  Users,
  Target,
  Loader2,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Layers,
  Sparkles,
  DollarSign,
  TrendingDown,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { SectorRequiredBanner } from "@/components/platform/sector-required-banner";
import { SECTOR_LABELS, HS_CODE_LABELS } from "@/lib/sectors";

interface MarketData {
  market: {
    countryCode: string;
    countryName: string;
    hsCode: string;
    demand: {
      totalImport: number;
      formatted: string;
      year: number;
    };
    turkeyShare: {
      exportValue: number;
      sharePercent: number;
      rank: number;
      formatted: string;
    };
    competitors: {
      countryCode: string;
      countryName: string;
      flag: string;
      value: number;
      share: number;
      formatted: string;
      isTurkey: boolean;
    }[];
    trend: {
      year: number;
      importValue: number;
    }[];
  } | null;
  fitScore: {
    total: number;
    level: string;
    label: string;
    color: string;
    breakdown: {
      marketSize: number;
      growth: number;
      competition: number;
      risk: number;
      logistics: number;
      tradeEase: number;
      currencyStability: number;
    };
  };
  meta: {
    hsCode: string;
    hasTradeAgreement: boolean;
    avgTariff: number;
  };
}

interface SubcategoryData {
  hsCode: string;
  descriptionTr: string;
  importValue: number;
  importFormatted: string;
  unitValue: number;
  unitValueFormatted: string;
  yearOverYearGrowth: number | null;
  turkeyExport: number;
  turkeyExportFormatted: string;
  turkeyShare: number;
}

interface SubcategoryInsight {
  type: "growth" | "opportunity" | "dominance" | "premium";
  title: string;
  description: string;
  color: string;
}

interface SubcategoryAnalysis {
  countryName: string;
  hsCode: string;
  year: number;
  totalImport: number;
  totalImportFormatted: string;
  subcategories: SubcategoryData[];
  insights: SubcategoryInsight[];
}

interface MarketTabProps {
  countryCode: string;
  countryName: string;
}

const SCORE_COLORS: Record<string, string> = {
  "tg-emerald": "#10B981",
  "tg-sky": "#0EA5E9",
  "tg-amber": "#F59E0B",
  "tg-rose": "#F43F5E",
};

const BREAKDOWN_LABELS: Record<string, { label: string; weight: number }> = {
  marketSize: { label: "Pazar Büyüklüğü", weight: 25 },
  growth: { label: "Büyüme Trendi", weight: 15 },
  competition: { label: "Rekabet", weight: 15 },
  risk: { label: "Risk", weight: 20 },
  logistics: { label: "Lojistik", weight: 10 },
  tradeEase: { label: "Ticaret Kolaylığı", weight: 10 },
  currencyStability: { label: "Döviz Stabilitesi", weight: 5 },
};

function getScoreVerdict(key: string, score: number): string {
  const verdicts: Record<string, [string, string, string, string, string]> = {
    marketSize: [
      "Çok küçük pazar",
      "Küçük pazar, sınırlı talep",
      "Orta ölçekli pazar",
      "Büyük pazar, iyi fırsatlar",
      "Dev pazar, yüksek talep",
    ],
    growth: [
      "Daralan pazar",
      "Durağan pazar",
      "Yavaş büyüme",
      "İstikrarlı büyüme",
      "Hızla büyüyen pazar",
    ],
    competition: [
      "Çok yoğun, giriş zor",
      "Yoğun rekabet",
      "Orta düzey rekabet",
      "Dağınık rekabet, fırsat var",
      "Düşük rekabet, pazar açık",
    ],
    risk: [
      "Yüksek risk, dikkatli olun",
      "Riskli ortam",
      "Orta düzey risk",
      "Güvenli, kabul edilebilir",
      "Çok güvenli ortam",
    ],
    logistics: [
      "Yetersiz altyapı",
      "Zayıf lojistik",
      "Yeterli altyapı",
      "İyi lojistik ağı",
      "Mükemmel altyapı",
    ],
    tradeEase: [
      "Yüksek bariyerler",
      "Zorlu giriş koşulları",
      "Orta seviye engeller",
      "Kolay erişim",
      "Çok kolay, anlaşmalı",
    ],
    currencyStability: [
      "Çok volatil, dikkat",
      "Yüksek dalgalanma",
      "Orta dalgalanma",
      "Stabil, düşük risk",
      "Çok stabil kur",
    ],
  };

  const levels = verdicts[key];
  if (!levels) return "";

  if (score >= 80) return levels[4];
  if (score >= 60) return levels[3];
  if (score >= 40) return levels[2];
  if (score >= 20) return levels[1];
  return levels[0];
}

function useMarketData(countryCode: string, hasProfile: boolean) {
  const [data, setData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(hasProfile);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!hasProfile) return;
    try {
      const r = await fetch(`/api/market/${countryCode}`);
      if (!r.ok) throw new Error("API error");
      setData(await r.json());
    } catch {
      setError("Pazar verisi yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, [countryCode, hasProfile]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data, loading, error };
}

function useSubcategoryData(countryCode: string, hasProfile: boolean) {
  const [data, setData] = useState<SubcategoryAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!hasProfile) return;
    setLoading(true);
    try {
      const r = await fetch(`/api/market/subcategories/${countryCode}`);
      if (!r.ok) return;
      setData(await r.json());
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [countryCode, hasProfile]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return { data, loading };
}

const INSIGHT_ICONS: Record<string, typeof TrendingUp> = {
  growth: TrendingUp,
  opportunity: Sparkles,
  dominance: Target,
  premium: DollarSign,
};

export function MarketTab({ countryCode, countryName }: MarketTabProps) {
  const { user } = useAuth();
  const hasProfile = user?.profileCompleted || !!user?.sector;

  const { data, loading, error } = useMarketData(countryCode, hasProfile);
  const { data: subData, loading: subLoading } = useSubcategoryData(countryCode, hasProfile);

  if (!user?.sector && !user?.profileCompleted) {
    return <SectorRequiredBanner />;
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="size-6 animate-spin text-tg-emerald" />
          <p className="text-xs text-tg-mist">Sektörel pazar verisi yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-lg border border-white/[0.06] bg-tg-slate/50 p-8 text-center">
        <BarChart3 className="mx-auto size-8 text-tg-mist/30" />
        <p className="mt-2 text-sm text-tg-mist">
          {error ?? "Pazar verisi bulunamadı"}
        </p>
      </div>
    );
  }

  const { market, fitScore, meta } = data;

  // Trend büyüme hesapla
  const trend = market?.trend ?? [];
  let growthPercent = 0;
  if (trend.length >= 2) {
    const first = trend[0].importValue;
    const last = trend[trend.length - 1].importValue;
    if (first > 0) growthPercent = ((last - first) / first) * 100;
  }

  const isGrowth = growthPercent > 0;

  const sectorLabel = user?.sector ? SECTOR_LABELS[user.sector] ?? user.sector : "";
  const hsLabel = meta.hsCode ? HS_CODE_LABELS[meta.hsCode] ?? `HS ${meta.hsCode}` : "";

  return (
    <div className="space-y-4">
      {/* Sektör bilgi banner */}
      <div className="flex items-center gap-2 rounded-lg border border-tg-sky/20 bg-tg-sky/[0.05] px-4 py-2">
        <Target className="size-4 text-tg-sky" />
        <span className="text-xs text-tg-cloud">
          <strong>{sectorLabel}</strong> sektörü · {hsLabel} · {countryName} pazarı
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Pazar Talebi */}
        <Card className="border-white/[0.06] bg-tg-slate/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
              <TrendingUp className="size-4" />
              Pazar Talebi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3">
                <div className="text-[10px] text-tg-mist">Toplam İthalat</div>
                <div className="mt-1 font-serif text-xl font-semibold text-tg-snow">
                  {market?.demand.formatted ?? "$0"}
                </div>
                <div className="text-[10px] text-tg-mist/50">
                  {market?.demand.year ?? "N/A"} verisi
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3">
                <div className="text-[10px] text-tg-mist">Türkiye Payı</div>
                <div className="mt-1 font-serif text-xl font-semibold text-tg-emerald">
                  %{market?.turkeyShare.sharePercent.toFixed(1) ?? "0"}
                </div>
                <div className="text-[10px] text-tg-mist/50">
                  {market?.turkeyShare.formatted ?? "$0"} · #{market?.turkeyShare.rank ?? "N/A"}
                </div>
              </div>
            </div>

            {/* Trend chart */}
            {trend.length >= 2 && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs text-tg-mist">İthalat Trendi</span>
                  <span
                    className={`flex items-center gap-1 text-xs font-medium ${
                      isGrowth ? "text-tg-emerald" : "text-tg-rose"
                    }`}
                  >
                    {isGrowth ? (
                      <ArrowUpRight className="size-3" />
                    ) : (
                      <ArrowDownRight className="size-3" />
                    )}
                    {isGrowth ? "+" : ""}
                    {growthPercent.toFixed(0)}%
                  </span>
                </div>
                <div className="h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={trend.map((t) => ({
                        name: t.year.toString(),
                        value: t.importValue / 1e6,
                      }))}
                    >
                      <defs>
                        <linearGradient id="marketGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0EA5E9" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#0EA5E9" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10, fill: "#94A3B8" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "#94A3B8" }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}B` : `${v.toFixed(0)}M`}`}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#111827",
                          border: "1px solid rgba(255,255,255,0.08)",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        labelStyle={{ color: "#94A3B8" }}
                        formatter={(value) => {
                          const v = Number(value) || 0;
                          return [`$${v >= 1000 ? `${(v / 1000).toFixed(1)}B` : `${v.toFixed(0)}M`}`, "İthalat"];
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#0EA5E9"
                        fill="url(#marketGradient)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Rekabet Haritası */}
        <Card className="border-white/[0.06] bg-tg-slate/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
              <Users className="size-4" />
              Rekabet Haritası
            </CardTitle>
          </CardHeader>
          <CardContent>
            {market && market.competitors.length > 0 ? (
              <div className="space-y-2">
                {/* Bar chart */}
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={market.competitors.slice(0, 8).map((c) => ({
                        name: c.countryName,
                        value: c.share,
                        isTurkey: c.isTurkey,
                      }))}
                      layout="vertical"
                    >
                      <XAxis
                        type="number"
                        tick={{ fontSize: 10, fill: "#94A3B8" }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `%${v}`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fontSize: 10, fill: "#E2E8F0" }}
                        axisLine={false}
                        tickLine={false}
                        width={80}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#111827",
                          border: "1px solid rgba(255,255,255,0.08)",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        formatter={(value) => {
                          const v = Number(value) || 0;
                          return [`%${v.toFixed(1)}`, "Pazar Payı"];
                        }}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {market.competitors.slice(0, 8).map((c, i) => (
                          <Cell
                            key={i}
                            fill={c.isTurkey ? "#10B981" : "#0EA5E9"}
                            opacity={c.isTurkey ? 1 : 0.6}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Competitors list */}
                <div className="space-y-1.5 pt-2">
                  {market.competitors.slice(0, 5).map((c, i) => (
                    <div
                      key={c.countryCode || i}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 ${
                        c.isTurkey
                          ? "border border-tg-emerald/20 bg-tg-emerald/[0.06]"
                          : "border border-white/[0.04] bg-white/[0.015]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-tg-mist">
                          #{i + 1}
                        </span>
                        <span className="text-sm">{c.flag}</span>
                        <span
                          className={`text-sm ${
                            c.isTurkey
                              ? "font-semibold text-tg-emerald"
                              : "text-tg-cloud"
                          }`}
                        >
                          {c.countryName}
                          {c.isTurkey && " (TR)"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-tg-mist">
                          {c.formatted}
                        </span>
                        <Badge
                          variant="outline"
                          className={`border-0 text-[10px] font-semibold ${
                            c.isTurkey
                              ? "bg-tg-emerald/15 text-tg-emerald"
                              : "bg-white/[0.06] text-tg-mist"
                          }`}
                        >
                          %{c.share.toFixed(1)}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <Users className="mx-auto size-8 text-tg-mist/30" />
                <p className="mt-2 text-sm text-tg-mist">
                  Rakip verisi bulunamadı
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pazar Uygunluk Skoru */}
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
            <Target className="size-4" />
            Pazar Uygunluk Skoru
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            {/* Score circle */}
            <div className="flex flex-col items-center">
              <div
                className="flex size-28 items-center justify-center rounded-full border-4"
                style={{
                  borderColor: SCORE_COLORS[fitScore.color] ?? "#94A3B8",
                }}
              >
                <div className="text-center">
                  <div
                    className="font-serif text-3xl font-bold"
                    style={{
                      color: SCORE_COLORS[fitScore.color] ?? "#94A3B8",
                    }}
                  >
                    {fitScore.total}
                  </div>
                  <div className="text-[10px] text-tg-mist">/100</div>
                </div>
              </div>
              <Badge
                variant="outline"
                className="mt-2 border-0 text-xs font-semibold"
                style={{
                  backgroundColor: `${SCORE_COLORS[fitScore.color] ?? "#94A3B8"}20`,
                  color: SCORE_COLORS[fitScore.color] ?? "#94A3B8",
                }}
              >
                {fitScore.label}
              </Badge>
            </div>

            {/* Breakdown bars */}
            <div className="flex-1 space-y-3">
              {Object.entries(fitScore.breakdown).map(([key, value]) => {
                const meta = BREAKDOWN_LABELS[key];
                const verdict = getScoreVerdict(key, value);
                const barColor =
                  value >= 70
                    ? "#10B981"
                    : value >= 40
                      ? "#0EA5E9"
                      : value >= 20
                        ? "#F59E0B"
                        : "#F43F5E";
                return (
                  <div key={key} className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="w-32 text-xs text-tg-mist">
                        {meta?.label ?? key}
                        <span className="ml-1 text-tg-mist/40">%{meta?.weight}</span>
                      </span>
                      <div className="flex-1">
                        <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${value}%`, backgroundColor: barColor }}
                          />
                        </div>
                      </div>
                      <span className="w-8 text-right text-xs font-medium text-tg-cloud">
                        {value}
                      </span>
                    </div>
                    {verdict && (
                      <div className="pl-[140px]">
                        <span
                          className="text-[10px] font-medium"
                          style={{ color: barColor }}
                        >
                          {verdict}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Meta info */}
          <div className="mt-4 flex flex-wrap gap-2">
            {meta.hasTradeAgreement && (
              <Badge
                variant="outline"
                className="border-tg-emerald/20 bg-tg-emerald/10 text-[10px] text-tg-emerald"
              >
                Ticaret Anlaşması Var
              </Badge>
            )}
            <Badge
              variant="outline"
              className="border-white/[0.06] text-[10px] text-tg-mist"
            >
              Ort. Tarife: %{meta.avgTariff}
            </Badge>
            <Badge
              variant="outline"
              className="border-white/[0.06] text-[10px] text-tg-mist"
            >
              HS: {meta.hsCode}
            </Badge>
          </div>

          <div className="mt-3 rounded-lg bg-tg-sky/[0.06] px-3 py-2 text-[11px] text-tg-mist/60">
            Kaynak: UN Comtrade, World Bank, Frankfurter · Veriler yıllık güncellenir
          </div>
        </CardContent>
      </Card>

      {/* Alt Kategori Analizi */}
      {subLoading && (
        <Card className="border-white/[0.06] bg-tg-slate/50">
          <CardContent className="flex h-32 items-center justify-center">
            <Loader2 className="size-5 animate-spin text-tg-violet" />
            <span className="ml-2 text-xs text-tg-mist">Alt kategori analizi yükleniyor...</span>
          </CardContent>
        </Card>
      )}

      {subData && subData.subcategories.length > 0 && (
        <>
          {/* Insights */}
          {subData.insights.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {subData.insights.map((insight, i) => {
                const Icon = INSIGHT_ICONS[insight.type] || Sparkles;
                const colorMap: Record<string, string> = {
                  "tg-emerald": "border-tg-emerald/20 bg-tg-emerald/[0.05]",
                  "tg-violet": "border-tg-violet/20 bg-tg-violet/[0.05]",
                  "tg-sky": "border-tg-sky/20 bg-tg-sky/[0.05]",
                  "tg-amber": "border-tg-amber/20 bg-tg-amber/[0.05]",
                };
                const textColorMap: Record<string, string> = {
                  "tg-emerald": "text-tg-emerald",
                  "tg-violet": "text-tg-violet",
                  "tg-sky": "text-tg-sky",
                  "tg-amber": "text-tg-amber",
                };
                return (
                  <div
                    key={i}
                    className={`rounded-lg border p-3 ${colorMap[insight.color] ?? "border-white/[0.06] bg-white/[0.02]"}`}
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <Icon className={`size-3.5 ${textColorMap[insight.color] ?? "text-tg-mist"}`} />
                      <span className={`text-xs font-semibold ${textColorMap[insight.color] ?? "text-tg-cloud"}`}>
                        {insight.title}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-tg-mist">
                      {insight.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Sub-category table */}
          <Card className="border-white/[0.06] bg-tg-slate/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
                <Layers className="size-4" />
                Alt Kategori Kırılımı
                <span className="ml-auto text-[10px] font-normal text-tg-mist">
                  {subData.year} · {subData.totalImportFormatted} toplam
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {subData.subcategories.slice(0, 10).map((sub) => {
                  const shareOfTotal = subData.totalImport > 0
                    ? (sub.importValue / subData.totalImport) * 100
                    : 0;
                  return (
                    <div
                      key={sub.hsCode}
                      className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className="shrink-0 border-tg-violet/20 bg-tg-violet/10 text-[9px] text-tg-violet"
                            >
                              HS {sub.hsCode}
                            </Badge>
                            <span className="truncate text-sm font-medium text-tg-cloud">
                              {sub.descriptionTr}
                            </span>
                          </div>
                          {/* Progress bar for share */}
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                            <div
                              className="h-full rounded-full bg-tg-violet/60"
                              style={{ width: `${Math.min(shareOfTotal, 100)}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          {/* Growth badge */}
                          {sub.yearOverYearGrowth !== null && (
                            <span
                              className={`flex items-center gap-0.5 text-[10px] font-semibold ${
                                sub.yearOverYearGrowth > 0
                                  ? "text-tg-emerald"
                                  : sub.yearOverYearGrowth < -5
                                    ? "text-tg-rose"
                                    : "text-tg-amber"
                              }`}
                            >
                              {sub.yearOverYearGrowth > 0 ? (
                                <ArrowUpRight className="size-3" />
                              ) : (
                                <TrendingDown className="size-3" />
                              )}
                              {sub.yearOverYearGrowth > 0 ? "+" : ""}
                              {sub.yearOverYearGrowth.toFixed(1)}%
                            </span>
                          )}
                          <span className="text-right font-serif text-sm font-semibold text-tg-snow">
                            {sub.importFormatted}
                          </span>
                        </div>
                      </div>
                      {/* Detail row */}
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-tg-mist">
                        {sub.unitValue > 0 && (
                          <span>
                            <DollarSign className="mr-0.5 inline size-2.5" />
                            {sub.unitValueFormatted}
                          </span>
                        )}
                        {sub.turkeyExport > 0 && (
                          <span>
                            🇹🇷 {sub.turkeyExportFormatted}
                            <span className="ml-1 text-tg-emerald">
                              (%{sub.turkeyShare.toFixed(1)})
                            </span>
                          </span>
                        )}
                        <span className="text-tg-mist/50">
                          Pazar payı: %{shareOfTotal.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 rounded-lg bg-tg-violet/[0.06] px-3 py-2 text-[11px] text-tg-mist/60">
                Kaynak: UN Comtrade (Subscription API) · HS4 seviye kırılım · {subData.subcategories.length} alt kategori
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

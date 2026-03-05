"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Globe,
  TrendingUp,
  Download,
  Loader2,
  ShieldCheck,
  BarChart3,
  Banknote,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Target,
  Users,
  Scale,
  Landmark,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-context";
import { SECTOR_LABELS, HS_CODE_LABELS } from "@/lib/sectors";
import {
  generateCountryReport,
  generateMarketEntryReport,
} from "@/lib/pdf/generate-report";
import { toast } from "sonner";

// ─── Types ───

interface SavedReport {
  id: string;
  title: string;
  type: "country" | "comparison" | "currency" | "market_entry";
  countryCode: string;
  countryName: string;
  createdAt: string;
  status: string;
}

interface CountryReportData {
  economic: {
    gdp: string;
    gdpFormatted: string;
    inflation: number | null;
    unemployment: number | null;
    riskScore: number;
    riskLevel: string;
    lpiScore: number | null;
    tradePctGdp: number | null;
  } | null;
  trade: {
    exportFormatted: string;
    importFormatted: string;
    totalFormatted: string;
    balanceFormatted: string;
    topExportSectors: { sectorName: string; share: number }[];
  } | null;
  currency: {
    pair: string;
    currentRate: number;
    change7d: string;
    change30d: string;
  } | null;
  holidays: {
    businessDaysNext30: number;
    totalUpcoming: number;
    holidays: { localName: string; date: string }[];
  } | null;
}

interface MarketEntryData {
  market: {
    demand: { totalImport: number; formatted: string; year: number };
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
    trend: { year: number; importValue: number }[];
  } | null;
  fitScore: {
    total: number;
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
  tariff: {
    effectiveRate: number;
    effectiveRateLabel: string;
    mfnRate: number | null;
    tradeAgreement: string | null;
    isCustomsUnion: boolean;
    source: string;
    requiredDocs: string[];
  } | null;
  meta: {
    countryCode: string;
    hsCode: string;
    hasTradeAgreement: boolean;
    avgTariff: number;
    currency?: string;
    currencyRate?: number;
    volatility?: number;
  };
  economic: {
    gdpFormatted: string;
    inflation: number | null;
    unemployment: number | null;
    riskScore: number;
    riskLevel: string;
    lpiScore: number | null;
  } | null;
}

interface ReportDetailSheetProps {
  report: SavedReport | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// ─── Helpers ───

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
    marketSize: ["Çok küçük", "Küçük pazar", "Orta ölçek", "Büyük pazar", "Dev pazar"],
    growth: ["Daralan", "Durağan", "Yavaş büyüme", "İstikrarlı", "Hızla büyüyen"],
    competition: ["Çok yoğun", "Yoğun", "Orta düzey", "Dağınık", "Düşük rekabet"],
    risk: ["Yüksek risk", "Riskli", "Orta risk", "Güvenli", "Çok güvenli"],
    logistics: ["Yetersiz", "Zayıf", "Yeterli", "İyi", "Mükemmel"],
    tradeEase: ["Yüksek bariyer", "Zorlu", "Orta", "Kolay", "Çok kolay"],
    currencyStability: ["Çok volatil", "Yüksek dalgalanma", "Orta", "Stabil", "Çok stabil"],
  };
  const levels = verdicts[key];
  if (!levels) return "";
  if (score >= 80) return levels[4];
  if (score >= 60) return levels[3];
  if (score >= 40) return levels[2];
  if (score >= 20) return levels[1];
  return levels[0];
}

function formatVal(v: number) {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(0)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(0)}K`;
  return `$${v.toFixed(0)}`;
}

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: string;
}) {
  return (
    <div className="rounded-lg border border-white/[0.04] bg-white/[0.02] p-3">
      <div className="text-[10px] uppercase tracking-wider text-tg-mist/60">{label}</div>
      <div className={`mt-1 font-serif text-lg font-semibold ${accent ?? "text-tg-snow"}`}>
        {value}
      </div>
      {sub && <div className="mt-0.5 text-[10px] text-tg-mist/40">{sub}</div>}
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  title,
}: {
  icon: React.ElementType;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2 pt-1">
      <Icon className="size-4 text-tg-mist/60" />
      <h3 className="text-sm font-semibold text-tg-cloud">{title}</h3>
    </div>
  );
}

// ─── Country Report View ───

function CountryReportView({ data }: { data: CountryReportData }) {
  const { economic, trade, currency, holidays } = data;

  return (
    <div className="space-y-5">
      {/* Economic Indicators */}
      {economic && (
        <div className="space-y-3">
          <SectionTitle icon={BarChart3} title="Ekonomik Göstergeler" />
          <div className="grid grid-cols-2 gap-2">
            <StatCard label="GDP" value={economic.gdpFormatted ?? "N/A"} />
            <StatCard
              label="Risk Skoru"
              value={`${economic.riskScore?.toFixed(1) ?? "N/A"}/10`}
              sub={economic.riskLevel}
              accent={
                economic.riskLevel === "Düşük"
                  ? "text-tg-emerald"
                  : economic.riskLevel === "Yüksek"
                    ? "text-tg-rose"
                    : "text-tg-amber"
              }
            />
            <StatCard
              label="Enflasyon"
              value={economic.inflation != null ? `%${economic.inflation.toFixed(1)}` : "N/A"}
            />
            <StatCard
              label="İşsizlik"
              value={economic.unemployment != null ? `%${economic.unemployment.toFixed(1)}` : "N/A"}
            />
            <StatCard
              label="LPI"
              value={economic.lpiScore != null ? `${economic.lpiScore.toFixed(1)}/5` : "N/A"}
              sub="Lojistik Performans"
            />
            <StatCard
              label="Ticaret/GDP"
              value={economic.tradePctGdp != null ? `%${economic.tradePctGdp.toFixed(0)}` : "N/A"}
            />
          </div>
        </div>
      )}

      {/* Trade Data */}
      {trade && (
        <div className="space-y-3">
          <SectionTitle icon={TrendingUp} title="TR Ticaret Verileri" />
          <div className="grid grid-cols-2 gap-2">
            <StatCard label="İhracat" value={trade.exportFormatted} accent="text-tg-emerald" />
            <StatCard label="İthalat" value={trade.importFormatted} accent="text-tg-sky" />
            <StatCard label="Toplam" value={trade.totalFormatted} />
            <StatCard label="Denge" value={trade.balanceFormatted} />
          </div>

          {trade.topExportSectors.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-medium text-tg-mist">İhracat Sektörleri</div>
              <div className="space-y-1.5">
                {trade.topExportSectors.slice(0, 6).map((s, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="flex-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-tg-cloud">{s.sectorName}</span>
                        <span className="font-medium text-tg-mist">%{s.share.toFixed(0)}</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-tg-sky/60"
                          style={{ width: `${Math.min(s.share, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Currency */}
      {currency && (
        <div className="space-y-3">
          <SectionTitle icon={Banknote} title="Döviz Bilgileri" />
          <div className="rounded-lg border border-white/[0.04] bg-white/[0.02] p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-tg-cloud">{currency.pair}</div>
                <div className="mt-1 font-serif text-xl font-semibold text-tg-snow">
                  {currency.currentRate?.toFixed(4) ?? "N/A"}
                </div>
              </div>
              <div className="flex gap-3 text-right">
                <div>
                  <div className="text-[10px] text-tg-mist/50">7 Gün</div>
                  <div className="text-xs font-medium text-tg-cloud">{currency.change7d}</div>
                </div>
                <div>
                  <div className="text-[10px] text-tg-mist/50">30 Gün</div>
                  <div className="text-xs font-medium text-tg-cloud">{currency.change30d}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Holidays */}
      {holidays && (
        <div className="space-y-3">
          <SectionTitle icon={CalendarDays} title="Takvim & İş Günleri" />
          <div className="grid grid-cols-2 gap-2">
            <StatCard
              label="İş Günü (30g)"
              value={holidays.businessDaysNext30.toString()}
              accent="text-tg-emerald"
            />
            <StatCard label="Tatil Sayısı" value={holidays.totalUpcoming.toString()} />
          </div>
          {holidays.holidays.length > 0 && (
            <div className="space-y-1">
              {holidays.holidays.slice(0, 5).map((h, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-md border border-white/[0.03] bg-white/[0.01] px-3 py-2 text-xs"
                >
                  <span className="text-tg-cloud">{h.localName}</span>
                  <span className="text-tg-mist/50">
                    {new Date(h.date).toLocaleDateString("tr-TR")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Market Entry Report View ───

function MarketEntryReportView({ data }: { data: MarketEntryData }) {
  const { market, fitScore, tariff, meta, economic } = data;

  const trend = market?.trend ?? [];
  let growthPercent = 0;
  if (trend.length >= 2) {
    const first = trend[0].importValue;
    const last = trend[trend.length - 1].importValue;
    if (first > 0) growthPercent = ((last - first) / first) * 100;
  }
  const isGrowth = growthPercent > 0;

  return (
    <div className="space-y-5">
      {/* Fit Score Hero */}
      <div className="rounded-xl border border-white/[0.06] bg-gradient-to-br from-tg-violet/[0.08] to-tg-emerald/[0.04] p-5">
        <div className="flex items-center gap-5">
          <div
            className="flex size-20 items-center justify-center rounded-full border-[3px]"
            style={{ borderColor: SCORE_COLORS[fitScore.color] ?? "#94A3B8" }}
          >
            <div className="text-center">
              <div
                className="font-serif text-2xl font-bold"
                style={{ color: SCORE_COLORS[fitScore.color] ?? "#94A3B8" }}
              >
                {fitScore.total}
              </div>
              <div className="text-[9px] text-tg-mist">/100</div>
            </div>
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold text-tg-snow">Pazar Uygunluk Skoru</div>
            <Badge
              variant="outline"
              className="mt-1 border-0 text-[10px] font-semibold"
              style={{
                backgroundColor: `${SCORE_COLORS[fitScore.color] ?? "#94A3B8"}20`,
                color: SCORE_COLORS[fitScore.color] ?? "#94A3B8",
              }}
            >
              {fitScore.label}
            </Badge>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {meta.hasTradeAgreement && (
                <Badge
                  variant="outline"
                  className="border-tg-emerald/20 bg-tg-emerald/10 text-[9px] text-tg-emerald"
                >
                  Ticaret Anlaşması
                </Badge>
              )}
              <Badge
                variant="outline"
                className="border-white/[0.06] text-[9px] text-tg-mist"
              >
                HS: {meta.hsCode}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="space-y-3">
        <SectionTitle icon={Target} title="Skor Detayı" />
        <div className="space-y-2.5">
          {Object.entries(fitScore.breakdown).map(([key, value]) => {
            const m = BREAKDOWN_LABELS[key];
            const barColor =
              value >= 70 ? "#10B981" : value >= 40 ? "#0EA5E9" : value >= 20 ? "#F59E0B" : "#F43F5E";
            return (
              <div key={key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-tg-mist">
                    {m?.label ?? key}
                    <span className="ml-1 text-tg-mist/30">%{m?.weight}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px]" style={{ color: barColor }}>
                      {getScoreVerdict(key, value)}
                    </span>
                    <span className="w-6 text-right font-medium text-tg-cloud">{value}</span>
                  </div>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${value}%`, backgroundColor: barColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Market Demand */}
      {market && (
        <div className="space-y-3">
          <SectionTitle icon={BarChart3} title="Pazar Talebi" />
          <div className="grid grid-cols-2 gap-2">
            <StatCard
              label="Toplam İthalat"
              value={market.demand.formatted}
              sub={`${market.demand.year} verisi`}
            />
            <StatCard
              label="Türkiye Payı"
              value={`%${market.turkeyShare.sharePercent.toFixed(1)}`}
              sub={`${market.turkeyShare.formatted} · #${market.turkeyShare.rank}`}
              accent="text-tg-emerald"
            />
          </div>

          {/* Trend */}
          {trend.length >= 2 && (
            <div className="rounded-lg border border-white/[0.04] bg-white/[0.02] p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-medium text-tg-mist">İthalat Trendi</span>
                <span
                  className={`flex items-center gap-1 text-xs font-semibold ${isGrowth ? "text-tg-emerald" : "text-tg-rose"}`}
                >
                  {isGrowth ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                  {isGrowth ? "+" : ""}{growthPercent.toFixed(0)}%
                </span>
              </div>
              <div className="flex items-end gap-1">
                {trend.map((t, i) => {
                  const max = Math.max(...trend.map((x) => x.importValue));
                  const height = max > 0 ? (t.importValue / max) * 48 : 4;
                  const isLast = i === trend.length - 1;
                  return (
                    <div key={t.year} className="flex flex-1 flex-col items-center gap-1">
                      <div
                        className={`w-full rounded-sm ${isLast ? "bg-tg-emerald" : "bg-tg-sky/40"}`}
                        style={{ height: `${Math.max(height, 4)}px` }}
                      />
                      <span className="text-[9px] text-tg-mist/50">{t.year}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Competitors */}
      {market && market.competitors.length > 0 && (
        <div className="space-y-3">
          <SectionTitle icon={Users} title="Rakipler" />
          <div className="space-y-1.5">
            {market.competitors.slice(0, 8).map((c, i) => (
              <div
                key={c.countryCode || i}
                className={`flex items-center justify-between rounded-lg px-3 py-2 ${
                  c.isTurkey
                    ? "border border-tg-emerald/20 bg-tg-emerald/[0.06]"
                    : "border border-white/[0.04] bg-white/[0.015]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 text-[10px] font-bold text-tg-mist/50">#{i + 1}</span>
                  <span className="text-sm">{c.flag}</span>
                  <span
                    className={`text-xs ${c.isTurkey ? "font-semibold text-tg-emerald" : "text-tg-cloud"}`}
                  >
                    {c.countryName}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-tg-mist">{c.formatted}</span>
                  <Badge
                    variant="outline"
                    className={`border-0 text-[9px] font-semibold ${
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
      )}

      {/* Economic */}
      {economic && (
        <div className="space-y-3">
          <SectionTitle icon={Landmark} title="Ekonomik Göstergeler" />
          <div className="grid grid-cols-3 gap-2">
            <StatCard label="GDP" value={economic.gdpFormatted ?? "N/A"} />
            <StatCard
              label="Enflasyon"
              value={economic.inflation != null ? `%${economic.inflation.toFixed(1)}` : "N/A"}
            />
            <StatCard
              label="İşsizlik"
              value={economic.unemployment != null ? `%${economic.unemployment.toFixed(1)}` : "N/A"}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <StatCard
              label="Risk"
              value={`${economic.riskScore?.toFixed(1) ?? "N/A"}/10`}
              sub={economic.riskLevel}
              accent={
                economic.riskLevel === "Düşük"
                  ? "text-tg-emerald"
                  : economic.riskLevel === "Yüksek"
                    ? "text-tg-rose"
                    : "text-tg-amber"
              }
            />
            <StatCard
              label="LPI"
              value={economic.lpiScore != null ? `${economic.lpiScore.toFixed(1)}/5` : "N/A"}
              sub="Lojistik Performans"
            />
          </div>
        </div>
      )}

      {/* Customs & Tariff */}
      {(tariff || meta.avgTariff != null) && (
        <div className="space-y-3">
          <SectionTitle icon={Scale} title="Gümrük & Mevzuat" />
          <div className="grid grid-cols-2 gap-2">
            <StatCard
              label="Tarife Oranı"
              value={tariff?.effectiveRateLabel ?? `%${meta.avgTariff}`}
              sub={tariff?.source}
            />
            {tariff?.tradeAgreement && (
              <StatCard label="Anlaşma" value={tariff.tradeAgreement} accent="text-tg-emerald" />
            )}
          </div>
          {tariff?.requiredDocs && tariff.requiredDocs.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-medium text-tg-mist">Gerekli Belgeler</div>
              {tariff.requiredDocs.map((doc, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-md border border-white/[0.03] bg-white/[0.01] px-3 py-2 text-xs text-tg-cloud"
                >
                  <FileText className="size-3 shrink-0 text-tg-mist/40" />
                  {doc}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───

export function ReportDetailSheet({
  report,
  open,
  onOpenChange,
}: ReportDetailSheetProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [countryData, setCountryData] = useState<CountryReportData | null>(null);
  const [marketData, setMarketData] = useState<MarketEntryData | null>(null);

  const fetchData = useCallback(async () => {
    if (!report) return;
    setLoading(true);
    setCountryData(null);
    setMarketData(null);

    try {
      if (report.type === "market_entry") {
        const [marketRes, econRes] = await Promise.all([
          fetch(`/api/market/${report.countryCode}`).then((r) => (r.ok ? r.json() : null)),
          fetch(`/api/economic/${report.countryCode}`).then((r) => (r.ok ? r.json() : null)),
        ]);
        if (marketRes) {
          setMarketData({ ...marketRes, economic: econRes });
        }
      } else {
        const [econRes, tradeRes, currencyRes, holidaysRes] = await Promise.all([
          fetch(`/api/economic/${report.countryCode}`).then((r) => (r.ok ? r.json() : null)),
          fetch(`/api/trade/${report.countryCode}`).then((r) => (r.ok ? r.json() : null)),
          fetch(
            `/api/currency/trend?base=${report.type === "currency" ? report.countryCode : "EUR"}&target=TRY&days=30`
          ).then((r) => (r.ok ? r.json() : null)),
          fetch(`/api/holidays/${report.countryCode}?days=90`).then((r) => (r.ok ? r.json() : null)),
        ]);
        setCountryData({
          economic: econRes,
          trade: tradeRes,
          currency: currencyRes,
          holidays: holidaysRes,
        });
      }
    } catch {
      toast.error("Rapor verisi yüklenirken bir hata oluştu");
    } finally {
      setLoading(false);
    }
  }, [report]);

  useEffect(() => {
    if (open && report) {
      fetchData();
    }
  }, [open, report, fetchData]);

  const handleExportPdf = useCallback(async () => {
    if (!report) return;
    setExporting(true);
    try {
      if (report.type === "market_entry" && marketData?.market) {
        const m = marketData.market;
        const fs = marketData.fitScore;

        generateMarketEntryReport({
          countryName: report.countryName,
          countryCode: report.countryCode,
          date: new Date(report.createdAt).toLocaleDateString("tr-TR"),
          companyName: user?.company ?? user?.firstName ?? "N/A",
          sectorLabel: SECTOR_LABELS[user?.sector ?? ""] ?? "Belirtilmedi",
          hsCode: `${user?.hsCode ?? marketData.meta?.hsCode ?? "N/A"} — ${HS_CODE_LABELS[user?.hsCode ?? ""] ?? ""}`,
          market: {
            totalImport: m.demand?.formatted ?? "N/A",
            year: m.demand?.year ?? new Date().getFullYear() - 1,
            turkeyExport: m.turkeyShare?.formatted ?? "N/A",
            turkeyShare: `%${m.turkeyShare?.sharePercent?.toFixed(1) ?? "0"}`,
            turkeyRank: m.turkeyShare?.rank ?? 0,
          },
          competitors: (m.competitors ?? []).map(
            (c: { countryName: string; share: number; formatted: string }) => ({
              name: c.countryName,
              share: `%${c.share.toFixed(1)}`,
              value: c.formatted,
            })
          ),
          trend: (m.trend ?? []).map((t: { year: number; importValue: number }) => ({
            year: t.year,
            value: formatVal(t.importValue),
          })),
          fitScore: {
            total: fs?.total ?? 0,
            label: fs?.label ?? "N/A",
            breakdown: fs?.breakdown ?? {
              marketSize: 0,
              growth: 0,
              competition: 0,
              risk: 0,
              logistics: 0,
              tradeEase: 0,
              currencyStability: 0,
            },
          },
          economic: {
            gdp: marketData.economic?.gdpFormatted ?? "N/A",
            inflation:
              marketData.economic?.inflation != null
                ? `%${marketData.economic.inflation.toFixed(1)}`
                : "N/A",
            unemployment:
              marketData.economic?.unemployment != null
                ? `%${marketData.economic.unemployment.toFixed(1)}`
                : "N/A",
            riskScore: marketData.economic?.riskScore?.toFixed(1) ?? "N/A",
            riskLevel: marketData.economic?.riskLevel ?? "Orta",
            lpi:
              marketData.economic?.lpiScore != null
                ? `${marketData.economic.lpiScore.toFixed(1)}/5`
                : "N/A",
          },
          currency: {
            pair: marketData.meta?.currency
              ? `${marketData.meta.currency}/TRY`
              : "EUR/TRY",
            rate: marketData.meta?.currencyRate?.toFixed(4) ?? "N/A",
            volatility:
              marketData.meta?.volatility != null
                ? `%${Math.abs(marketData.meta.volatility).toFixed(1)}`
                : "N/A",
          },
          customs: {
            tariff:
              marketData.meta?.avgTariff != null
                ? `%${marketData.meta.avgTariff}`
                : "N/A",
            agreement: marketData.meta?.hasTradeAgreement
              ? "Evet (Tercihli Tarife)"
              : null,
            docs: [
              "Ticari Fatura (Commercial Invoice)",
              "Çeki Listesi (Packing List)",
              "Konşimento / CMR (Bill of Lading)",
              "Menşe Şahadetnamesi (Certificate of Origin)",
              marketData.meta?.hasTradeAgreement
                ? "A.TR / EUR.1 Dolaşım Belgesi"
                : "Genel Dolaşım Belgesi",
            ],
          },
        });
        toast.success("Pazar Giriş Raporu indirildi");
      } else if (countryData) {
        generateCountryReport({
          title: report.title,
          date: new Date(report.createdAt).toLocaleDateString("tr-TR"),
          countryName: report.countryName,
          countryCode: report.countryCode,
          economic: {
            gdp: countryData.economic?.gdpFormatted ?? "N/A",
            inflation:
              countryData.economic?.inflation != null
                ? `%${countryData.economic.inflation.toFixed(1)}`
                : "N/A",
            unemployment:
              countryData.economic?.unemployment != null
                ? `%${countryData.economic.unemployment.toFixed(1)}`
                : "N/A",
            riskScore: countryData.economic?.riskScore?.toFixed(1) ?? "N/A",
            riskLevel: countryData.economic?.riskLevel ?? "Orta",
            lpi:
              countryData.economic?.lpiScore != null
                ? `${countryData.economic.lpiScore.toFixed(1)}/5`
                : "N/A",
            tradePctGdp:
              countryData.economic?.tradePctGdp != null
                ? `%${countryData.economic.tradePctGdp.toFixed(0)}`
                : "N/A",
          },
          trade: {
            exportFormatted: countryData.trade?.exportFormatted ?? "N/A",
            importFormatted: countryData.trade?.importFormatted ?? "N/A",
            totalFormatted: countryData.trade?.totalFormatted ?? "N/A",
            balanceFormatted: countryData.trade?.balanceFormatted ?? "N/A",
            topSectors:
              countryData.trade?.topExportSectors?.map(
                (s: { sectorName: string; share: number }) => ({
                  name: s.sectorName,
                  share: s.share.toFixed(0),
                })
              ) ?? [],
          },
          currency: {
            pair: countryData.currency?.pair ?? "EUR/TRY",
            rate: countryData.currency?.currentRate?.toFixed(4) ?? "N/A",
            change7d: countryData.currency?.change7d ?? "N/A",
            change30d: countryData.currency?.change30d ?? "N/A",
          },
          holidays: {
            businessDays: countryData.holidays?.businessDaysNext30 ?? 0,
            totalHolidays: countryData.holidays?.totalUpcoming ?? 0,
            upcoming:
              countryData.holidays?.holidays?.slice(0, 5).map(
                (h: { localName: string; date: string }) => ({
                  name: h.localName,
                  date: new Date(h.date).toLocaleDateString("tr-TR"),
                })
              ) ?? [],
          },
        });
        toast.success("PDF raporu indirildi");
      }
    } catch {
      toast.error("PDF oluşturulurken bir hata oluştu");
    } finally {
      setExporting(false);
    }
  }, [report, user, countryData, marketData]);

  const isMarketEntry = report?.type === "market_entry";
  const hasData = isMarketEntry ? !!marketData : !!countryData;

  const typeLabel =
    report?.type === "market_entry"
      ? "Pazar Giriş"
      : report?.type === "country"
        ? "Ülke Analizi"
        : report?.type === "currency"
          ? "Döviz Analizi"
          : "Karşılaştırma";

  const typeColor =
    report?.type === "market_entry"
      ? "bg-tg-violet/15 text-tg-violet"
      : report?.type === "country"
        ? "bg-tg-sky/15 text-tg-sky"
        : report?.type === "currency"
          ? "bg-tg-amber/15 text-tg-amber"
          : "bg-tg-violet/15 text-tg-violet";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto border-white/[0.06] bg-tg-ink sm:max-w-xl"
        showCloseButton
      >
        {report && (
          <>
            <SheetHeader className="sticky top-0 z-10 border-b border-white/[0.06] bg-tg-ink/95 px-5 pb-4 pt-5 backdrop-blur-sm">
              <div className="flex items-start justify-between gap-3 pr-8">
                <div className="min-w-0">
                  <SheetTitle className="font-serif text-lg text-tg-snow">
                    {report.title}
                  </SheetTitle>
                  <SheetDescription className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className={`border-0 text-[10px] font-semibold ${typeColor}`}>
                      {typeLabel}
                    </Badge>
                    <span className="text-[11px] text-tg-mist/50">
                      {new Date(report.createdAt).toLocaleDateString("tr-TR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </SheetDescription>
                </div>
              </div>
              {/* Export button */}
              <Button
                size="sm"
                variant="outline"
                className="mt-3 w-full border-white/[0.08] bg-white/[0.03] text-tg-cloud hover:bg-white/[0.06]"
                onClick={handleExportPdf}
                disabled={!hasData || exporting}
              >
                {exporting ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Download className="mr-2 size-4" />
                )}
                PDF İndir
              </Button>
            </SheetHeader>

            <div className="px-5 pb-8 pt-4">
              {loading ? (
                <div className="flex h-64 flex-col items-center justify-center gap-3">
                  <Loader2 className="size-6 animate-spin text-tg-emerald" />
                  <p className="text-xs text-tg-mist">Rapor verisi yükleniyor...</p>
                </div>
              ) : !hasData ? (
                <div className="flex h-48 flex-col items-center justify-center gap-2">
                  {isMarketEntry ? (
                    <ShieldCheck className="size-8 text-tg-mist/30" />
                  ) : (
                    <Globe className="size-8 text-tg-mist/30" />
                  )}
                  <p className="text-sm text-tg-mist">Rapor verisi yüklenemedi</p>
                  <p className="text-xs text-tg-mist/50">
                    {isMarketEntry
                      ? "Pazar verisi için firma profilinizi tamamlayın."
                      : "Lütfen daha sonra tekrar deneyin."}
                  </p>
                </div>
              ) : isMarketEntry && marketData ? (
                <MarketEntryReportView data={marketData} />
              ) : countryData ? (
                <CountryReportView data={countryData} />
              ) : null}

              {hasData && (
                <>
                  <Separator className="my-5 bg-white/[0.06]" />
                  <div className="rounded-lg bg-white/[0.02] px-3 py-2 text-center text-[10px] text-tg-mist/40">
                    Kaynak: World Bank, UN Comtrade, Frankfurter (ECB), Nager.Date
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

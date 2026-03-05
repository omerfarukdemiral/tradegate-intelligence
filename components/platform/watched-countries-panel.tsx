"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Globe,
  TrendingUp,
  Shield,
  Clock,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  Trash2,
  Loader2,
  FileText,
  GitCompareArrows,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AddCountryDialog } from "./add-country-dialog";
import { DashboardInsights } from "./dashboard-insights";
import { MarketFitRanking } from "./market-fit-ranking";
import { WeeklyActions } from "./weekly-actions";
import { DailyTip } from "./daily-tip";
import { MarketPulse } from "./market-pulse";
import { ExportReadiness } from "./export-readiness";
import { useWatchedCountriesDB } from "@/lib/hooks/use-watched-countries-db";
import { useAuth } from "@/lib/auth-context";

interface StoredAlert {
  id: string;
  type: "currency" | "holiday" | "risk" | "opportunity";
  title: string;
  description: string;
  createdAt: string;
  severity: "warning" | "info" | "critical" | "positive";
  resolved: boolean;
}

const ALERT_COLORS: Record<string, string> = {
  currency: "text-tg-amber",
  holiday: "text-tg-violet",
  risk: "text-tg-rose",
  opportunity: "text-tg-emerald",
};

interface CountryRateData {
  code: string;
  pair: string;
  rate: string;
  change: string;
  positive: boolean;
  riskLevel: string;
  riskColor: string;
}

interface DashboardStats {
  countryCount: number;
  eurTry: string;
  eurChange: string;
  totalHolidays: number;
}

export function WatchedCountriesPanel() {
  const { countries, addCountry, removeCountry, isWatched, isHydrated } =
    useWatchedCountriesDB();
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<StoredAlert[]>([]);
  const [rateData, setRateData] = useState<Record<string, CountryRateData>>({});
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch alerts from DB
  useEffect(() => {
    if (!user) return;
    fetch("/api/user/alerts")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.alerts) setAlerts(data.alerts);
      })
      .catch(() => {});
  }, [user]);

  // Fetch rates + risk data for watched countries
  useEffect(() => {
    if (!isHydrated || countries.length === 0) {
      setLoading(false);
      return;
    }

    async function fetchData() {
      setLoading(true);
      try {
        const uniqueCurrencies = [
          ...new Set(countries.map((c) => c.currencyCode)),
        ];

        // Fetch current + 7-day-ago rates in parallel
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const histDate = sevenDaysAgo.toISOString().split("T")[0];

        const [ratesJson, histJson, ...riskResults] = await Promise.all([
          fetch(`/api/currency?base=TRY&symbols=${uniqueCurrencies.join(",")}`).then((r) => r.ok ? r.json() : null),
          fetch(`/api/currency?base=TRY&symbols=${uniqueCurrencies.join(",")}&date=${histDate}`).then((r) => r.ok ? r.json() : null),
          ...countries.map((c) =>
            fetch(`/api/economic/${c.code}`).then((r) => r.ok ? r.json() : null).catch(() => null)
          ),
        ]);

        // Invert TRY-based rates
        const toTRY = (rates: Record<string, number> | null) => {
          const result: Record<string, number> = {};
          if (rates) {
            for (const [cur, rate] of Object.entries(rates)) {
              result[cur] = rate > 0 ? Math.round((1 / rate) * 10000) / 10000 : 0;
            }
          }
          return result;
        };

        const tryRates = toTRY(ratesJson?.rates);
        const tryRatesOld = toTRY(histJson?.rates);

        const newRateData: Record<string, CountryRateData> = {};
        countries.forEach((country, i) => {
          const rate = tryRates[country.currencyCode];
          const oldRate = tryRatesOld[country.currencyCode];
          const risk = riskResults[i];

          let change = "N/A";
          let positive = true;
          if (rate && oldRate && oldRate > 0) {
            const pct = ((rate - oldRate) / oldRate) * 100;
            positive = pct >= 0;
            change = `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
          }

          newRateData[country.code] = {
            code: country.code,
            pair: `${country.currencyCode}/TRY`,
            rate: rate ? rate.toFixed(2) : "N/A",
            change,
            positive,
            riskLevel: risk?.riskLevel ?? "Orta",
            riskColor:
              risk?.riskLevel === "Düşük"
                ? "bg-tg-emerald/15 text-tg-emerald"
                : risk?.riskLevel === "Yüksek"
                  ? "bg-tg-rose/15 text-tg-rose"
                  : "bg-tg-amber/15 text-tg-amber",
          };
        });

        setRateData(newRateData);

        // Holidays count
        let totalHolidays = 0;
        try {
          const holidayResults = await Promise.all(
            countries.slice(0, 3).map((c) =>
              fetch(`/api/holidays/${c.code}?days=30`).then((r) => r.ok ? r.json() : null).catch(() => null)
            )
          );
          totalHolidays = holidayResults.reduce((sum, h) => sum + (h?.totalUpcoming ?? 0), 0);
        } catch { /* ignore */ }

        // Average risk score
        const riskScores = riskResults.filter((r) => r?.riskScore != null).map((r) => r.riskScore as number);
        const avgRisk = riskScores.length > 0
          ? (riskScores.reduce((s, v) => s + v, 0) / riskScores.length).toFixed(1)
          : "N/A";

        setStats({
          countryCount: countries.length,
          eurTry: tryRates["EUR"] ? tryRates["EUR"].toFixed(2) : "N/A",
          eurChange: avgRisk,
          totalHolidays,
        });
      } catch { /* ignore */ } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [countries, isHydrated]);

  if (!isHydrated) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-tg-emerald" />
      </div>
    );
  }

  const statCards = [
    {
      label: "İzlenen Ülkeler",
      value: stats?.countryCount.toString() ?? "0",
      sub: `${countries.length} aktif`,
      icon: Globe,
      color: "text-tg-sky",
      bgColor: "bg-tg-sky/10",
    },
    {
      label: "Ortalama Risk",
      value: stats?.eurChange ?? "N/A",
      sub: "World Bank Governance",
      icon: Shield,
      color: "text-tg-emerald",
      bgColor: "bg-tg-emerald/10",
    },
    {
      label: "EUR/TRY",
      value: stats?.eurTry ?? "N/A",
      sub: "Frankfurter (ECB)",
      icon: TrendingUp,
      color: "text-tg-amber",
      bgColor: "bg-tg-amber/10",
    },
    {
      label: "Yaklaşan Tatiller",
      value: stats?.totalHolidays.toString() ?? "0",
      sub: "Önümüzdeki 30 gün",
      icon: Clock,
      color: "text-tg-violet",
      bgColor: "bg-tg-violet/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-medium text-tg-snow">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-tg-mist">
            İhracat portföyünüzün anlık görünümü
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AddCountryDialog onAdd={addCountry} isWatched={isWatched} />
          <Button variant="outline" size="sm" className="border-white/10 text-tg-cloud" asChild>
            <Link href="/rapor">
              <FileText className="mr-1.5 size-3.5" />
              Rapor Oluştur
            </Link>
          </Button>
          {countries.length >= 2 && (
            <Button variant="outline" size="sm" className="border-white/10 text-tg-cloud" asChild>
              <Link href="/karsilastir">
                <GitCompareArrows className="mr-1.5 size-3.5" />
                Karşılaştır
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="border-white/[0.06] bg-tg-slate/50">
            <CardContent className="p-5">
              <div
                className={`flex size-10 items-center justify-center rounded-lg ${stat.bgColor}`}
              >
                <stat.icon className={`size-5 ${stat.color}`} />
              </div>
              <div className="mt-4">
                <div className="font-serif text-2xl font-semibold text-tg-snow">
                  {loading ? (
                    <Loader2 className="size-5 animate-spin text-tg-mist" />
                  ) : (
                    stat.value
                  )}
                </div>
                <div className="mt-0.5 text-xs text-tg-mist">{stat.label}</div>
              </div>
              <div className="mt-2 text-[11px] text-tg-mist/60">{stat.sub}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Weekly Actions */}
      <WeeklyActions />

      {/* Daily Tip */}
      <DailyTip />

      {/* Export Readiness Score */}
      <ExportReadiness />

      {/* Insights */}
      <DashboardInsights />

      {/* Market Fit Ranking */}
      {user?.profileCompleted && countries.length > 0 && (
        <MarketFitRanking
          countries={countries.map((c) => ({
            code: c.code,
            name: c.name,
            flag: c.flag,
          }))}
        />
      )}

      {/* Market Pulse */}
      <MarketPulse />

      {/* Countries List */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Card className="border-white/[0.06] bg-tg-slate/50">
            <CardHeader className="flex-row items-center justify-between pb-4">
              <CardTitle className="text-base font-semibold text-tg-cloud">
                İzlenen Ülkeler
              </CardTitle>
              <Link
                href="/karsilastir"
                className="text-xs text-tg-sky hover:underline"
              >
                Tümünü Karşılaştır
              </Link>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="size-5 animate-spin text-tg-emerald" />
                </div>
              ) : countries.length === 0 ? (
                <div className="rounded-lg border border-dashed border-white/[0.08] py-12 text-center">
                  <Globe className="mx-auto size-8 text-tg-mist/30" />
                  <p className="mt-2 text-sm text-tg-mist">
                    Henüz izlenen ülke yok
                  </p>
                  <p className="mt-1 text-xs text-tg-mist/50">
                    Yukarıdaki &quot;Ülke Ekle&quot; butonuyla ülke ekleyin
                  </p>
                </div>
              ) : (
                countries.map((country) => {
                  const data = rateData[country.code];
                  return (
                    <div
                      key={country.code}
                      className="group flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3 transition-colors hover:border-white/[0.08] hover:bg-white/[0.03]"
                    >
                      <Link
                        href={`/ulke/${country.code}`}
                        className="flex flex-1 items-center gap-3"
                      >
                        <span className="text-xl">{country.flag}</span>
                        <div>
                          <div className="text-sm font-medium text-tg-cloud">
                            {country.name}
                          </div>
                          <div className="text-[11px] text-tg-mist/50">
                            {country.currencyCode}/TRY
                          </div>
                        </div>
                      </Link>
                      <div className="flex items-center gap-3">
                        <Badge
                          variant="outline"
                          className={`border-0 text-[10px] font-semibold ${data?.riskColor ?? "bg-tg-amber/15 text-tg-amber"}`}
                        >
                          {data?.riskLevel ?? "..."}
                        </Badge>
                        <div className="text-right">
                          <div className="text-xs font-medium text-tg-cloud">
                            {data?.rate ?? "..."}
                          </div>
                          {data?.change && data.change !== "N/A" && (
                            <span
                              className={`flex items-center text-[11px] font-semibold ${
                                data.positive
                                  ? "text-tg-emerald"
                                  : "text-tg-rose"
                              }`}
                            >
                              {data.positive ? (
                                <ArrowUpRight className="size-3" />
                              ) : (
                                <ArrowDownRight className="size-3" />
                              )}
                              {data.change}
                            </span>
                          )}
                        </div>
                        <Link href={`/ulke/${country.code}`}>
                          <ChevronRight className="size-4 text-tg-mist/30 transition-colors group-hover:text-tg-mist" />
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-tg-mist/30 opacity-0 transition-opacity hover:text-tg-rose group-hover:opacity-100"
                          onClick={() => removeCountry(country.code)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Alerts */}
        <div>
          <Card className="border-white/[0.06] bg-tg-slate/50">
            <CardHeader className="flex-row items-center justify-between pb-4">
              <CardTitle className="text-base font-semibold text-tg-cloud">
                Son Uyarılar
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {(alerts.filter((a) => !a.resolved).length === 0) ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-tg-mist">Aktif uyarı yok</p>
                </div>
              ) : (
                alerts
                  .filter((a) => !a.resolved)
                  .slice(0, 3)
                  .map((alert) => (
                    <div
                      key={alert.id}
                      className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3"
                    >
                      <p className={`text-sm leading-relaxed ${ALERT_COLORS[alert.type] ?? "text-tg-mist"}`}>
                        {alert.title}
                      </p>
                      <div className="mt-2 text-[10px] text-tg-mist/40">
                        {new Date(alert.createdAt).toLocaleDateString("tr-TR")}
                      </div>
                    </div>
                  ))
              )}
              <Button
                variant="ghost"
                className="w-full text-xs text-tg-mist hover:text-tg-cloud"
                asChild
              >
                <Link href="/izleme">Tüm uyarıları gör</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

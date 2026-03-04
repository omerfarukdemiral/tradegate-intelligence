"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  Shield,
  TrendingUp,
  Calendar,
  DollarSign,
  Plus,
  X,
  Loader2,
  Search,
  Target,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth-context";

interface SearchResult {
  code: string;
  name: string;
  flag: string;
  capital: string;
  region: string;
  currencyCode: string;
}

interface CompareCountry {
  code: string;
  flag: string;
  name: string;
  currencyCode: string;
  risk: number;
  riskLevel: string;
  riskColor: string;
  rate: string;
  gdp: string;
  inflation: string;
  lpi: string;
  businessDays: number;
  holidays: number;
  // Sektörel metrikler
  fitScore: number | null;
  fitLabel: string;
  sectoralImport: string;
  turkeyShare: string;
}

export default function ComparisonPage() {
  const { user } = useAuth();
  const [selectedCodes, setSelectedCodes] = useState<
    { code: string; flag: string; name: string; currencyCode: string }[]
  >([
    { code: "DE", flag: "🇩🇪", name: "Almanya", currencyCode: "EUR" },
    { code: "GB", flag: "🇬🇧", name: "İngiltere", currencyCode: "GBP" },
    { code: "IQ", flag: "🇮🇶", name: "Irak", currencyCode: "USD" },
  ]);
  const [countries, setCountries] = useState<CompareCountry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  const fetchComparisonData = useCallback(async () => {
    if (selectedCodes.length === 0) {
      setCountries([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const uniqueCurrencies = [
        ...new Set(selectedCodes.map((c) => c.currencyCode)),
      ];

      // Paralel fetch: ekonomik veri + kur
      const [ratesRes, ...economicResults] = await Promise.all([
        fetch(
          `/api/currency?base=TRY&symbols=${uniqueCurrencies.join(",")}`
        ).then((r) => (r.ok ? r.json() : null)),
        ...selectedCodes.map((c) =>
          fetch(`/api/economic/${c.code}`)
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        ),
      ]);

      // TRY bazlı kurları ters çevir
      const tryRates: Record<string, number> = {};
      if (ratesRes?.rates) {
        for (const [cur, rate] of Object.entries(ratesRes.rates)) {
          tryRates[cur] =
            (rate as number) > 0
              ? Math.round((1 / (rate as number)) * 10000) / 10000
              : 0;
        }
      }

      // Tatil + Market verilerini paralel fetch et
      const hasProfile = user?.profileCompleted;
      const [holidayResults, marketResults] = await Promise.all([
        Promise.all(
          selectedCodes.map((c) =>
            fetch(`/api/holidays/${c.code}?days=30`)
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null)
          )
        ),
        hasProfile
          ? Promise.all(
              selectedCodes.map((c) =>
                fetch(`/api/market/${c.code}`)
                  .then((r) => (r.ok ? r.json() : null))
                  .catch(() => null)
              )
            )
          : Promise.resolve(selectedCodes.map(() => null)),
      ]);

      const data: CompareCountry[] = selectedCodes.map((sel, i) => {
        const econ = economicResults[i];
        const hol = holidayResults[i];
        const mkt = marketResults[i];
        const cur = sel.currencyCode;

        return {
          code: sel.code,
          flag: sel.flag,
          name: sel.name,
          currencyCode: cur,
          risk: econ?.riskScore ?? 5,
          riskLevel: econ?.riskLevel ?? "Orta",
          riskColor:
            econ?.riskLevel === "Düşük"
              ? "text-tg-emerald"
              : econ?.riskLevel === "Yüksek"
                ? "text-tg-rose"
                : "text-tg-amber",
          rate: tryRates[cur]?.toFixed(2) ?? "N/A",
          gdp: econ?.gdpFormatted ?? "N/A",
          inflation:
            econ?.inflation != null
              ? `%${econ.inflation.toFixed(1)}`
              : "N/A",
          lpi:
            econ?.lpiScore != null
              ? econ.lpiScore.toFixed(1)
              : "N/A",
          businessDays: hol?.businessDaysNext30 ?? 0,
          holidays: hol?.totalUpcoming ?? 0,
          fitScore: mkt?.fitScore?.total ?? null,
          fitLabel: mkt?.fitScore?.label ?? "",
          sectoralImport: mkt?.market?.demand?.formatted ?? "N/A",
          turkeyShare: mkt?.market?.turkeyShare?.sharePercent != null
            ? `%${mkt.market.turkeyShare.sharePercent.toFixed(1)}`
            : "N/A",
        };
      });

      setCountries(data);
    } catch {
      // Veri alınamadı
    } finally {
      setLoading(false);
    }
  }, [selectedCodes, user?.profileCompleted]);

  useEffect(() => {
    fetchComparisonData();
  }, [fetchComparisonData]);

  // Arama debounce
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/countries/search?q=${encodeURIComponent(searchQuery)}`
        );
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results);
        }
      } catch {
        // Arama hatası
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const addCountry = (result: SearchResult) => {
    if (selectedCodes.some((c) => c.code === result.code)) return;
    if (selectedCodes.length >= 5) return;

    setSelectedCodes((prev) => [
      ...prev,
      {
        code: result.code,
        flag: result.flag,
        name: result.name,
        currencyCode: result.currencyCode,
      },
    ]);
    setDialogOpen(false);
    setSearchQuery("");
  };

  const removeCountry = (code: string) => {
    setSelectedCodes((prev) => prev.filter((c) => c.code !== code));
  };

  // Dinamik grid: metrik kolonu + ülke sayısı kadar kolon
  const gridStyle = { gridTemplateColumns: `1fr repeat(${countries.length}, 1fr)` };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-medium text-tg-snow">
            Ülke Karşılaştırma
          </h1>
          <p className="mt-1 text-sm text-tg-mist">
            Hedef ülkelerinizi yan yana kıyaslayın (max 5)
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" disabled={selectedCodes.length >= 5}>
              <Plus className="mr-1.5 size-4" />
              Ülke Ekle
            </Button>
          </DialogTrigger>
          <DialogContent className="border-white/[0.08] bg-tg-slate sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg text-tg-snow">
                Karşılaştırmaya Ülke Ekle
              </DialogTitle>
            </DialogHeader>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tg-mist/50" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ülke adı veya kodu ara..."
                className="border-white/[0.08] bg-white/[0.03] pl-10 text-tg-cloud placeholder:text-tg-mist/40"
                autoFocus
              />
            </div>
            <div className="max-h-[300px] space-y-1 overflow-y-auto">
              {searching && (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="size-5 animate-spin text-tg-emerald" />
                </div>
              )}
              {!searching && searchResults.length === 0 && searchQuery.length >= 2 && (
                <p className="py-8 text-center text-sm text-tg-mist/50">
                  Sonuç bulunamadı
                </p>
              )}
              {!searching &&
                searchResults.map((r) => {
                  const already = selectedCodes.some((c) => c.code === r.code);
                  return (
                    <button
                      key={r.code}
                      onClick={() => !already && addCountry(r)}
                      disabled={already}
                      className="flex w-full items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3 text-left transition-colors hover:border-white/[0.08] hover:bg-white/[0.03] disabled:opacity-50"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{r.flag}</span>
                        <div>
                          <div className="text-sm font-medium text-tg-cloud">
                            {r.name}
                          </div>
                          <div className="text-[11px] text-tg-mist/50">
                            {r.capital} · {r.currencyCode}
                          </div>
                        </div>
                      </div>
                      {already ? (
                        <Badge
                          variant="outline"
                          className="border-0 bg-tg-emerald/15 text-[10px] text-tg-emerald"
                        >
                          Eklendi
                        </Badge>
                      ) : (
                        <Plus className="size-4 text-tg-mist" />
                      )}
                    </button>
                  );
                })}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="size-8 animate-spin text-tg-emerald" />
        </div>
      ) : countries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/[0.08] py-16 text-center">
          <ArrowRightLeft className="mx-auto size-8 text-tg-mist/30" />
          <p className="mt-3 text-sm text-tg-mist">
            Karşılaştırma için ülke ekleyin
          </p>
        </div>
      ) : (
        <>
          {/* Country Headers */}
          <div className="grid gap-4" style={gridStyle}>
            <div className="flex items-center gap-2 text-sm font-medium text-tg-mist">
              <ArrowRightLeft className="size-4" />
              Metrik
            </div>
            {countries.map((c) => (
              <Link key={c.code} href={`/ulke/${c.code}`}>
                <Card className="group relative border-white/[0.06] bg-tg-slate/50 transition-colors hover:border-white/[0.1]">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      removeCountry(c.code);
                    }}
                    className="absolute right-2 top-2 z-10 rounded-full p-1 text-tg-mist/30 opacity-0 transition-opacity hover:bg-white/[0.06] hover:text-tg-rose group-hover:opacity-100"
                  >
                    <X className="size-3" />
                  </button>
                  <CardContent className="flex items-center gap-3 p-4">
                    <span className="text-2xl">{c.flag}</span>
                    <div>
                      <div className="font-medium text-tg-cloud">{c.name}</div>
                      <Badge
                        variant="outline"
                        className={`mt-0.5 border-0 text-[10px] font-semibold ${
                          c.risk <= 3
                            ? "bg-tg-emerald/15 text-tg-emerald"
                            : c.risk <= 6
                              ? "bg-tg-amber/15 text-tg-amber"
                              : "bg-tg-rose/15 text-tg-rose"
                        }`}
                      >
                        {c.riskLevel}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* Metric Rows */}
          {[
            {
              icon: Shield,
              label: "Risk Skoru",
              render: (c: CompareCountry) => (
                <>
                  <span className={`font-serif text-xl font-semibold ${c.riskColor}`}>
                    {c.risk.toFixed(1)}
                  </span>
                  <span className="ml-1 text-xs text-tg-mist">/10</span>
                  <div className="mt-0.5 text-[11px] text-tg-mist">{c.riskLevel}</div>
                </>
              ),
            },
            {
              icon: TrendingUp,
              label: "Döviz Kuru",
              render: (c: CompareCountry) => (
                <>
                  <span className="font-serif text-xl font-semibold text-tg-snow">
                    {c.rate}
                  </span>
                  <span className="ml-1 text-xs text-tg-mist">
                    {c.currencyCode}/TRY
                  </span>
                </>
              ),
            },
            {
              icon: DollarSign,
              label: "GDP",
              render: (c: CompareCountry) => (
                <>
                  <span className="font-serif text-xl font-semibold text-tg-snow">
                    {c.gdp}
                  </span>
                  <div className="mt-0.5 text-[11px] text-tg-mist">
                    Enflasyon: {c.inflation}
                  </div>
                </>
              ),
            },
            {
              icon: Calendar,
              label: "İş Günü (30g)",
              render: (c: CompareCountry) => (
                <>
                  <span className="font-serif text-xl font-semibold text-tg-snow">
                    {c.businessDays}
                  </span>
                  <span className="ml-1 text-xs text-tg-mist">gün</span>
                  <div className="mt-0.5 text-[11px] text-tg-mist">
                    {c.holidays} tatil
                  </div>
                </>
              ),
            },
          ].map((row) => (
            <div key={row.label} className="grid gap-4" style={gridStyle}>
              <div className="flex items-center gap-2 self-center text-sm text-tg-mist">
                <row.icon className="size-4" />
                {row.label}
              </div>
              {countries.map((c) => (
                <Card key={c.code} className="border-white/[0.06] bg-tg-slate/30">
                  <CardContent className="p-4">{row.render(c)}</CardContent>
                </Card>
              ))}
            </div>
          ))}

          {/* Sektörel Metrikler (profil tamamlanmışsa) */}
          {user?.profileCompleted && countries.some(c => c.fitScore !== null) && (
            <>
              {[
                {
                  icon: Target,
                  label: "Pazar Uygunluk",
                  render: (c: CompareCountry) => (
                    c.fitScore !== null ? (
                      <>
                        <span className={`font-serif text-xl font-semibold ${
                          c.fitScore >= 80 ? "text-tg-emerald"
                          : c.fitScore >= 60 ? "text-tg-sky"
                          : c.fitScore >= 40 ? "text-tg-amber"
                          : "text-tg-rose"
                        }`}>
                          {c.fitScore}
                        </span>
                        <span className="ml-1 text-xs text-tg-mist">/100</span>
                        <div className="mt-0.5 text-[11px] text-tg-mist">{c.fitLabel}</div>
                      </>
                    ) : (
                      <span className="text-xs text-tg-mist/50">N/A</span>
                    )
                  ),
                },
                {
                  icon: BarChart3,
                  label: "Sektörel İthalat",
                  render: (c: CompareCountry) => (
                    <>
                      <span className="font-serif text-xl font-semibold text-tg-snow">
                        {c.sectoralImport}
                      </span>
                      <div className="mt-0.5 text-[11px] text-tg-mist">
                        TR Payı: {c.turkeyShare}
                      </div>
                    </>
                  ),
                },
              ].map((row) => (
                <div key={row.label} className="grid gap-4" style={gridStyle}>
                  <div className="flex items-center gap-2 self-center text-sm text-tg-mist">
                    <row.icon className="size-4" />
                    {row.label}
                  </div>
                  {countries.map((c) => (
                    <Card key={c.code} className="border-tg-violet/10 bg-tg-violet/[0.03]">
                      <CardContent className="p-4">{row.render(c)}</CardContent>
                    </Card>
                  ))}
                </div>
              ))}
            </>
          )}

          {/* LPI Comparison */}
          <Card className="border-white/[0.06] bg-tg-slate/50">
            <CardHeader>
              <CardTitle className="text-base text-tg-cloud">
                Lojistik Performans Endeksi (LPI)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {countries.map((c) => (
                  <div key={c.code} className="flex items-center gap-4">
                    <span className="w-24 text-sm text-tg-mist">
                      {c.flag} {c.name}
                    </span>
                    <div className="flex-1">
                      <div className="h-3 overflow-hidden rounded-full bg-white/[0.04]">
                        <div
                          className="h-full rounded-full bg-tg-sky transition-all"
                          style={{
                            width: `${(parseFloat(c.lpi) / 5) * 100 || 0}%`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="w-12 text-right text-sm font-semibold text-tg-cloud">
                      {c.lpi}/5
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-[11px] text-tg-mist/50">
                Kaynak: World Bank Logistics Performance Index · Otomatik güncelleme
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

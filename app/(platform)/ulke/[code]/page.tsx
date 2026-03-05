import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Globe,
  TrendingUp,
  Calendar,
  DollarSign,
  Shield,
  Clock,
  Building2,
  Package,
  CloudSun,
  Wind,
  Droplets,
  Ship,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getCountryByCode } from "@/lib/api/rest-countries";
import { getCountryEconomicData } from "@/lib/api/world-bank";
import { getUpcomingHolidays, getBusinessDays } from "@/lib/api/nager-date";
import { getTradeData } from "@/lib/api/comtrade";
import { getWeatherForecast } from "@/lib/api/open-meteo";
import { CurrencyChart } from "@/components/platform/currency-chart";
import { CountryActions } from "@/components/platform/country-actions";
import { MarketTab } from "@/components/platform/market-tab";

interface PageProps {
  params: Promise<{ code: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { code } = await params;
  const country = await getCountryByCode(code.toUpperCase());
  return {
    title: country ? `${country.name} — Ülke Profili` : "Ülke Profili",
  };
}

export default async function CountryProfilePage({ params }: PageProps) {
  const { code } = await params;
  const upperCode = code.toUpperCase();

  // Tüm API çağrılarını paralel yap
  const [country, economic, holidays, tradeData, weather] = await Promise.all([
    getCountryByCode(upperCode),
    getCountryEconomicData(upperCode),
    getUpcomingHolidays(upperCode, 90),
    getTradeData(upperCode),
    getWeatherForecast(upperCode),
  ]);

  if (!country) {
    notFound();
  }

  // İş günü hesapla (30 gün)
  const now = new Date();
  const thirtyDaysLater = new Date();
  thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
  const businessDays = await getBusinessDays(upperCode, now, thirtyDaysLater);

  // Ülke para birimi
  const currencyEntries = Object.entries(country.currencies);
  const primaryCurrency = currencyEntries[0];
  const currencyCode = primaryCurrency?.[0] ?? "EUR";
  const currencyName = primaryCurrency?.[1]?.name ?? "N/A";
  const currencySymbol = primaryCurrency?.[1]?.symbol ?? "";

  // Dil
  const primaryLanguage = Object.values(country.languages)[0] ?? "N/A";

  // Nüfus formatı
  const formattedPop =
    country.population >= 1_000_000_000
      ? `${(country.population / 1_000_000_000).toFixed(1)}B`
      : country.population >= 1_000_000
      ? `${(country.population / 1_000_000).toFixed(1)}M`
      : country.population.toLocaleString("tr-TR");

  // Risk badge rengi
  const riskBadgeClass =
    economic.riskLevel === "Düşük"
      ? "bg-tg-emerald/15 text-tg-emerald"
      : economic.riskLevel === "Orta"
      ? "bg-tg-amber/15 text-tg-amber"
      : "bg-tg-rose/15 text-tg-rose";

  // UN Comtrade ihracat sektörleri
  const topExportSectors = tradeData?.topExportSectors ?? [];

  // Önümüzdeki 30 gün içindeki tatiller
  const upcomingHolidays30 = holidays.filter((h) => {
    const hDate = new Date(h.date);
    return hDate <= thirtyDaysLater;
  });

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Back */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="size-8 p-0 text-tg-mist">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div className="text-sm text-tg-mist">
          <Link href="/dashboard" className="hover:text-tg-cloud">
            Dashboard
          </Link>
          <span className="mx-2 text-tg-mist/30">/</span>
          <span className="text-tg-cloud">{country.name}</span>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="text-4xl">{country.flag}</span>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-2xl font-medium text-tg-snow">
                {country.name}
              </h1>
              <Badge
                variant="outline"
                className={`border-0 text-[11px] font-semibold ${riskBadgeClass}`}
              >
                {economic.riskLevel} Risk
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-tg-mist">
              {country.region} · {country.capital} · {currencyName} ({currencyCode})
            </p>
          </div>
        </div>
        <CountryActions
          country={{
            name: country.name,
            flag: country.flag,
            code: upperCode,
            riskLevel: economic.riskLevel,
            riskScore: economic.riskScore,
            currency: currencyCode,
            gdp: economic.gdpFormatted,
            inflation:
              economic.inflation !== null
                ? `%${economic.inflation.toFixed(1)}`
                : null,
            businessDays,
            holidays: upcomingHolidays30.length,
          }}
        />
      </div>

      {/* Quick Stats — World Bank gerçek verisi */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          {
            label: "Risk Skoru",
            value: economic.riskScore.toFixed(1),
            icon: Shield,
            color: "text-tg-emerald",
          },
          {
            label: "GDP",
            value: economic.gdpFormatted,
            icon: DollarSign,
            color: "text-tg-sky",
          },
          {
            label: "Enflasyon",
            value:
              economic.inflation !== null
                ? `%${economic.inflation.toFixed(1)}`
                : "N/A",
            icon: TrendingUp,
            color: "text-tg-amber",
          },
          {
            label: "LPI",
            value:
              economic.lpiScore !== null
                ? `${economic.lpiScore.toFixed(1)}/5`
                : "N/A",
            icon: Package,
            color: "text-tg-violet",
          },
        ].map((stat) => (
          <Card key={stat.label} className="border-white/[0.06] bg-tg-slate/50">
            <CardContent className="p-4">
              <stat.icon className={`size-4 ${stat.color}`} />
              <div className="mt-2 font-serif text-xl font-semibold text-tg-snow">
                {stat.value}
              </div>
              <div className="text-[11px] text-tg-mist">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Tabs defaultValue="genel" className="space-y-4">
        <TabsList className="border-white/[0.06] bg-tg-slate/50">
          <TabsTrigger value="genel">Genel</TabsTrigger>
          <TabsTrigger value="pazar">Pazar</TabsTrigger>
          <TabsTrigger value="ekonomi">Ekonomi</TabsTrigger>
          <TabsTrigger value="doviz">Döviz</TabsTrigger>
          <TabsTrigger value="takvim">Takvim</TabsTrigger>
          <TabsTrigger value="sevkiyat">Sevkiyat</TabsTrigger>
        </TabsList>

        {/* GENEL */}
        <TabsContent value="genel">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="border-white/[0.06] bg-tg-slate/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
                  <Globe className="size-4" />
                  Genel Bilgiler
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: "Başkent", value: country.capital },
                  { label: "Nüfus", value: formattedPop },
                  { label: "Dil", value: primaryLanguage },
                  {
                    label: "Para Birimi",
                    value: `${currencyName} (${currencySymbol})`,
                  },
                  { label: "Saat Dilimi", value: country.timezones[0] ?? "N/A" },
                  {
                    label: "Bölge",
                    value: `${country.region}${country.subregion ? ` · ${country.subregion}` : ""}`,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between border-b border-white/[0.04] pb-2 last:border-0"
                  >
                    <span className="text-sm text-tg-mist">{item.label}</span>
                    <span className="text-sm font-medium text-tg-cloud">
                      {item.value}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-white/[0.06] bg-tg-slate/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
                  <Package className="size-4" />
                  TR → {country.name} Ticaret
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Ticaret hacimleri */}
                {tradeData && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                      <div className="font-serif text-lg font-semibold text-tg-emerald">
                        {tradeData.exportFormatted}
                      </div>
                      <div className="text-[10px] text-tg-mist">İhracat</div>
                    </div>
                    <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                      <div className="font-serif text-lg font-semibold text-tg-amber">
                        {tradeData.importFormatted}
                      </div>
                      <div className="text-[10px] text-tg-mist">İthalat</div>
                    </div>
                  </div>
                )}

                {/* İhracat sektörleri */}
                <div className="text-[11px] font-medium text-tg-mist">
                  Başlıca İhracat Sektörleri
                </div>
                {topExportSectors.length > 0
                  ? topExportSectors.map((sector, i) => (
                      <div
                        key={`${sector.hsCode}-${i}`}
                        className="flex items-center gap-3 rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-2.5"
                      >
                        <span className="flex size-7 items-center justify-center rounded-full bg-tg-sky/10 text-xs font-bold text-tg-sky">
                          {i + 1}
                        </span>
                        <span className="flex-1 text-sm text-tg-cloud">
                          {sector.sectorName}
                        </span>
                        <span className="text-xs text-tg-mist/50">
                          %{sector.share.toFixed(0)}
                        </span>
                      </div>
                    ))
                  : ["Tekstil", "Gıda", "Demir-çelik", "Makine"].map(
                      (item, i) => (
                        <div
                          key={item}
                          className="flex items-center gap-3 rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-2.5"
                        >
                          <span className="flex size-7 items-center justify-center rounded-full bg-tg-sky/10 text-xs font-bold text-tg-sky">
                            {i + 1}
                          </span>
                          <span className="text-sm text-tg-cloud">{item}</span>
                        </div>
                      )
                    )}

                {tradeData && (
                  <div className="rounded-lg bg-tg-sky/[0.06] px-3 py-2 text-[11px] text-tg-mist/60">
                    Kaynak: UN Comtrade · {tradeData.year} verileri
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* PAZAR — Sektörel Pazar Analizi */}
        <TabsContent value="pazar">
          <MarketTab countryCode={upperCode} countryName={country.name} />
        </TabsContent>

        {/* EKONOMİ — World Bank gerçek verisi */}
        <TabsContent value="ekonomi">
          <Card className="border-white/[0.06] bg-tg-slate/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
                <Building2 className="size-4" />
                Ekonomik Göstergeler
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                {
                  label: "GDP",
                  value: economic.gdpFormatted,
                  detail:
                    economic.gdpGrowth !== null
                      ? `${economic.gdpGrowth >= 0 ? "+" : ""}${economic.gdpGrowth.toFixed(1)}%`
                      : "N/A",
                },
                {
                  label: "Enflasyon",
                  value:
                    economic.inflation !== null
                      ? `%${economic.inflation.toFixed(1)}`
                      : "N/A",
                  detail: "Yıllık",
                },
                {
                  label: "İşsizlik",
                  value:
                    economic.unemployment !== null
                      ? `%${economic.unemployment.toFixed(1)}`
                      : "N/A",
                  detail: "ILO tanımı",
                },
                {
                  label: "Ticaret/GDP",
                  value:
                    economic.tradePctGdp !== null
                      ? `%${economic.tradePctGdp.toFixed(0)}`
                      : "N/A",
                  detail: "İhracat + İthalat",
                },
                {
                  label: "Lojistik Performans",
                  value:
                    economic.lpiScore !== null
                      ? `${economic.lpiScore.toFixed(1)}/5`
                      : "N/A",
                  detail: "LPI Endeksi",
                },
                {
                  label: "Risk Skoru",
                  value: `${economic.riskScore.toFixed(1)}/10`,
                  detail: economic.riskLevel,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between border-b border-white/[0.04] pb-3 last:border-0"
                >
                  <span className="text-sm text-tg-mist">{item.label}</span>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-tg-cloud">
                      {item.value}
                    </span>
                    <span className="ml-2 text-[11px] text-tg-mist/50">
                      {item.detail}
                    </span>
                  </div>
                </div>
              ))}
              <div className="mt-2 rounded-lg bg-tg-sky/[0.06] px-3 py-2 text-[11px] text-tg-mist/60">
                Kaynak: World Bank Open Data API · Otomatik güncelleme
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* DÖVİZ — Frankfurter gerçek verisi + Recharts */}
        <TabsContent value="doviz">
          <Card className="border-white/[0.06] bg-tg-slate/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
                <TrendingUp className="size-4" />
                {currencyCode}/TRY Döviz Trendi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CurrencyChart base={currencyCode} target="TRY" days={30} />
              <div className="mt-4 flex items-center gap-2">
                <span className="text-[11px] text-tg-mist/50">
                  Kaynak: Frankfurter (ECB) · Günlük güncelleme
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAKVİM — Nager.Date gerçek verisi */}
        <TabsContent value="takvim">
          <Card className="border-white/[0.06] bg-tg-slate/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
                <Calendar className="size-4" />
                Yaklaşan Tatiller & İş Günleri
              </CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingHolidays30.length > 0 && (
                <div className="mb-4 rounded-lg bg-tg-amber/[0.06] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Clock className="size-4 text-tg-amber" />
                    <span className="text-sm font-medium text-tg-amber">
                      Önümüzdeki 30 günde {upcomingHolidays30.length} resmi tatil
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-tg-mist/60">
                    Sevkiyat planlamanızı tatil tarihlerine göre ayarlayın
                  </p>
                </div>
              )}

              {holidays.length > 0 ? (
                <div className="space-y-2">
                  {holidays.slice(0, 8).map((holiday) => (
                    <div
                      key={`${holiday.date}-${holiday.name}`}
                      className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <Calendar className="size-4 text-tg-violet" />
                        <div>
                          <div className="text-sm font-medium text-tg-cloud">
                            {holiday.localName}
                          </div>
                          <div className="text-[11px] text-tg-mist/50">
                            {new Date(holiday.date).toLocaleDateString("tr-TR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            })}
                          </div>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="border-0 bg-tg-violet/15 text-[10px] font-semibold text-tg-violet"
                      >
                        {holiday.global ? "Ulusal" : "Bölgesel"}
                      </Badge>
                    </div>
                  ))}
                  {holidays.length > 8 && (
                    <p className="pt-2 text-center text-[11px] text-tg-mist/50">
                      +{holidays.length - 8} daha fazla tatil (90 gün içinde)
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-8 text-center">
                  <Calendar className="mx-auto size-8 text-tg-mist/30" />
                  <p className="mt-2 text-sm text-tg-mist">
                    Bu ülke için tatil verisi bulunamadı
                  </p>
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { label: "İş Günü (30g)", value: businessDays.toString() },
                  {
                    label: "Tatil Günü (90g)",
                    value: holidays.length.toString(),
                  },
                  { label: "Saat Dilimi", value: country.timezones[0] ?? "N/A" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center"
                  >
                    <div className="font-serif text-lg font-semibold text-tg-snow">
                      {item.value}
                    </div>
                    <div className="text-[10px] text-tg-mist">{item.label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-lg bg-tg-sky/[0.06] px-3 py-2 text-[11px] text-tg-mist/60">
                Kaynak: Nager.Date API · Haftalık güncelleme
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEVKİYAT — Open-Meteo hava durumu + sevkiyat penceresi */}
        <TabsContent value="sevkiyat">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Sevkiyat Penceresi */}
            <Card className="border-white/[0.06] bg-tg-slate/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
                  <Ship className="size-4" />
                  7 Günlük Sevkiyat Penceresi
                </CardTitle>
              </CardHeader>
              <CardContent>
                {weather ? (
                  <div className="space-y-2">
                    {weather.bestDay && (
                      <div className="mb-4 rounded-lg bg-tg-emerald/[0.06] px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Ship className="size-4 text-tg-emerald" />
                          <span className="text-sm font-medium text-tg-emerald">
                            En uygun sevkiyat günü:{" "}
                            {new Date(weather.bestDay).toLocaleDateString("tr-TR", {
                              day: "numeric",
                              month: "long",
                              weekday: "long",
                            })}
                          </span>
                        </div>
                      </div>
                    )}
                    {weather.shippingWindows.map((window) => {
                      const scoreColor =
                        window.score >= 80
                          ? "text-tg-emerald"
                          : window.score >= 60
                            ? "text-tg-sky"
                            : window.score >= 40
                              ? "text-tg-amber"
                              : "text-tg-rose";
                      const scoreBg =
                        window.score >= 80
                          ? "bg-tg-emerald/15"
                          : window.score >= 60
                            ? "bg-tg-sky/15"
                            : window.score >= 40
                              ? "bg-tg-amber/15"
                              : "bg-tg-rose/15";

                      return (
                        <div
                          key={window.date}
                          className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="text-sm text-tg-cloud">
                              {new Date(window.date).toLocaleDateString("tr-TR", {
                                day: "numeric",
                                month: "short",
                                weekday: "short",
                              })}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-tg-mist/50">
                              {window.reason}
                            </span>
                            <Badge
                              variant="outline"
                              className={`border-0 text-[10px] font-semibold ${scoreBg} ${scoreColor}`}
                            >
                              {window.label}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <CloudSun className="mx-auto size-8 text-tg-mist/30" />
                    <p className="mt-2 text-sm text-tg-mist">
                      Bu ülke için hava durumu verisi bulunamadı
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Hava Durumu Tahmini */}
            <Card className="border-white/[0.06] bg-tg-slate/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
                  <CloudSun className="size-4" />
                  {weather?.city ?? country.capital} Hava Durumu
                </CardTitle>
              </CardHeader>
              <CardContent>
                {weather ? (
                  <div className="space-y-2">
                    <div className="mb-4 grid grid-cols-2 gap-2">
                      <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                        <div className="font-serif text-lg font-semibold text-tg-snow">
                          {weather.averageTemp}°C
                        </div>
                        <div className="text-[10px] text-tg-mist">Ort. Sıcaklık</div>
                      </div>
                      <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                        <div className="font-serif text-lg font-semibold text-tg-snow">
                          {weather.shippingWindows.filter((w) => w.score >= 60).length}/7
                        </div>
                        <div className="text-[10px] text-tg-mist">Uygun Gün</div>
                      </div>
                    </div>
                    {weather.forecast.map((day) => (
                      <div
                        key={day.date}
                        className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-2.5"
                      >
                        <div className="text-sm text-tg-cloud">
                          {new Date(day.date).toLocaleDateString("tr-TR", {
                            day: "numeric",
                            month: "short",
                            weekday: "short",
                          })}
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="text-tg-cloud">
                            {Math.round(day.tempMin)}° / {Math.round(day.tempMax)}°
                          </span>
                          <span className="flex items-center gap-1 text-tg-sky">
                            <Droplets className="size-3" />
                            {day.precipitation.toFixed(0)}mm
                          </span>
                          <span className="flex items-center gap-1 text-tg-mist/60">
                            <Wind className="size-3" />
                            {Math.round(day.windSpeed)}km/h
                          </span>
                          <span className="w-24 text-right text-tg-mist/50">
                            {day.weatherDesc}
                          </span>
                        </div>
                      </div>
                    ))}
                    <div className="mt-3 rounded-lg bg-tg-sky/[0.06] px-3 py-2 text-[11px] text-tg-mist/60">
                      Kaynak: Open-Meteo · Saatlik güncelleme
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <CloudSun className="mx-auto size-8 text-tg-mist/30" />
                    <p className="mt-2 text-sm text-tg-mist">
                      Hava durumu verisi bulunamadı
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

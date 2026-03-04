"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Shield,
  TrendingUp,
  Truck,
  FileCheck2,
  CreditCard,
  AlertTriangle,
  Download,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  Ship,
  FileText,
  Info,
  Banknote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import jsPDF from "jspdf";

interface PaymentRecommendation {
  method: string;
  label: string;
  description: string;
  suitability: "Önerilen" | "Alternatif" | "Riskli";
  color: string;
}

interface ShippingRecommendation {
  bestDay: string | null;
  bestDayLabel: string;
  reason: string;
  avoidDates: { date: string; reason: string }[];
  estimatedTransitDays: number;
  transportMode: string;
  transportReason: string;
}

interface CurrencyStrategy {
  pair: string;
  currentRate: number;
  change7d: number;
  change30d: number;
  volatility: "Düşük" | "Orta" | "Yüksek";
  recommendation: string;
  hedgeUrgency: "Acil" | "Normal" | "Bekle";
  hedgeColor: string;
}

interface CustomsEstimate {
  avgTariffRate: string;
  tradeAgreement: string | null;
  requiredDocs: string[];
  estimatedClearanceDays: number;
  tips: string[];
}

interface RiskAssessment {
  overallScore: number;
  level: string;
  color: string;
  factors: { label: string; score: number; detail: string }[];
  insuranceRecommendation: string;
}

interface ActionCardData {
  country: {
    code: string;
    name: string;
    flag: string;
    capital: string;
    currency: string;
    region: string;
  };
  generatedAt: string;
  payment: PaymentRecommendation[];
  shipping: ShippingRecommendation;
  currency: CurrencyStrategy;
  customs: CustomsEstimate;
  risk: RiskAssessment;
  summary: string;
  tradeData?: {
    exportFormatted: string;
    importFormatted: string;
    topSectors: { sectorName: string; share: number }[];
  } | null;
  marketContext?: {
    sectorLabel: string;
    demandFormatted: string;
    turkeySharePercent: number;
    topCompetitor: string;
    topCompetitorShare: number;
  } | null;
}

export default function ActionCardPage() {
  const params = useParams();
  const code = (params.code as string)?.toUpperCase();
  const [data, setData] = useState<ActionCardData | null>(null);
  const [loading, setLoading] = useState(!!code);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    fetch(`/api/action/${code}`)
      .then((res) => {
        if (!res.ok) throw new Error("Veri alınamadı");
        return res.json();
      })
      .then((d) => { if (!cancelled) setData(d); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [code]);

  const exportPDF = () => {
    if (!data) return;
    const doc = new jsPDF();
    const c = data.country;
    let y = 20;

    doc.setFontSize(18);
    doc.text(`${c.name} - Ihracat Aksiyon Karti`, 14, y);
    y += 10;
    doc.setFontSize(10);
    doc.text(`Olusturulma: ${new Date(data.generatedAt).toLocaleDateString("tr-TR")}`, 14, y);
    y += 10;

    // Summary
    doc.setFontSize(11);
    doc.text("OZET", 14, y);
    y += 6;
    doc.setFontSize(9);
    const summaryLines = doc.splitTextToSize(data.summary, 180);
    doc.text(summaryLines, 14, y);
    y += summaryLines.length * 5 + 6;

    // Risk
    doc.setFontSize(11);
    doc.text(`RISK DEGERLENDIRMESI: ${data.risk.level} (${data.risk.overallScore.toFixed(1)}/10)`, 14, y);
    y += 6;
    doc.setFontSize(9);
    doc.text(data.risk.insuranceRecommendation, 14, y);
    y += 8;

    // Payment
    doc.setFontSize(11);
    doc.text("ODEME YONTEMI ONERILERI", 14, y);
    y += 6;
    doc.setFontSize(9);
    for (const p of data.payment) {
      doc.text(`[${p.suitability}] ${p.label} - ${p.description}`, 14, y);
      y += 5;
    }
    y += 4;

    // Shipping
    doc.setFontSize(11);
    doc.text("SEVKIYAT ONERISI", 14, y);
    y += 6;
    doc.setFontSize(9);
    doc.text(`En uygun gun: ${data.shipping.bestDayLabel}`, 14, y);
    y += 5;
    doc.text(`Transit suresi: ~${data.shipping.estimatedTransitDays} gun (${data.shipping.transportMode})`, 14, y);
    y += 5;
    doc.text(`Neden: ${data.shipping.transportReason}`, 14, y);
    y += 8;

    // Currency
    doc.setFontSize(11);
    doc.text("DOVIZ STRATEJISI", 14, y);
    y += 6;
    doc.setFontSize(9);
    doc.text(`${data.currency.pair}: ${data.currency.currentRate.toFixed(4)}`, 14, y);
    y += 5;
    doc.text(`Volatilite: ${data.currency.volatility} | Hedge: ${data.currency.hedgeUrgency}`, 14, y);
    y += 5;
    const curLines = doc.splitTextToSize(data.currency.recommendation, 180);
    doc.text(curLines, 14, y);
    y += curLines.length * 5 + 6;

    // Customs
    if (y < 250) {
      doc.setFontSize(11);
      doc.text("GUMRUK BILGILERI", 14, y);
      y += 6;
      doc.setFontSize(9);
      doc.text(`Ortalama tarife: ${data.customs.avgTariffRate}`, 14, y);
      y += 5;
      if (data.customs.tradeAgreement) {
        doc.text(`Ticaret anlasmasi: ${data.customs.tradeAgreement}`, 14, y);
        y += 5;
      }
      doc.text(`Tahmini gumrukleme: ~${data.customs.estimatedClearanceDays} gun`, 14, y);
    }

    // Footer
    doc.setFontSize(8);
    doc.text("TradeGate Intelligence | tradegate.io", 14, 285);

    doc.save(`aksiyon-karti-${c.code.toLowerCase()}.pdf`);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto size-8 animate-spin text-tg-emerald" />
          <p className="mt-3 text-sm text-tg-mist">
            Aksiyon kartı hazırlanıyor...
          </p>
          <p className="mt-1 text-xs text-tg-mist/50">
            6 veri kaynağı analiz ediliyor
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="mx-auto size-8 text-tg-rose" />
          <p className="mt-3 text-sm text-tg-cloud">
            Aksiyon kartı yüklenemedi
          </p>
          <p className="mt-1 text-xs text-tg-mist">{error}</p>
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="mt-4 border-white/10">
              Dashboard&apos;a Dön
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const { country, payment, shipping, currency, customs, risk, summary, marketContext } = data;

  const urgencyIcon = {
    Acil: <AlertTriangle className="size-4" />,
    Normal: <Clock className="size-4" />,
    Bekle: <CheckCircle2 className="size-4" />,
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link href={`/ulke/${country.code}`}>
          <Button variant="ghost" size="sm" className="size-8 p-0 text-tg-mist">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div className="text-sm text-tg-mist">
          <Link href="/dashboard" className="hover:text-tg-cloud">
            Dashboard
          </Link>
          <span className="mx-2 text-tg-mist/30">/</span>
          <Link href={`/ulke/${country.code}`} className="hover:text-tg-cloud">
            {country.name}
          </Link>
          <span className="mx-2 text-tg-mist/30">/</span>
          <span className="text-tg-cloud">Aksiyon Kartı</span>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="text-4xl">{country.flag}</span>
          <div>
            <h1 className="font-serif text-2xl font-medium text-tg-snow">
              {country.name} — İhracat Aksiyon Kartı
            </h1>
            <p className="mt-0.5 text-sm text-tg-mist">
              {new Date(data.generatedAt).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              tarihinde oluşturuldu
            </p>
          </div>
        </div>
        <Button
          onClick={exportPDF}
          className="bg-tg-emerald text-white hover:bg-tg-emerald/90"
        >
          <Download className="mr-2 size-4" />
          PDF İndir
        </Button>
      </div>

      {/* Summary Card */}
      <Card className="border-tg-emerald/20 bg-tg-emerald/[0.04]">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 size-5 shrink-0 text-tg-emerald" />
            <p className="text-sm leading-relaxed text-tg-cloud">{summary}</p>
          </div>
        </CardContent>
      </Card>

      {/* Market Context — Sektörel Pazar Bilgisi */}
      {marketContext && (
        <Card className="border-tg-violet/20 bg-tg-violet/[0.04]">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <TrendingUp className="mt-0.5 size-5 shrink-0 text-tg-violet" />
              <div className="flex-1">
                <p className="text-sm font-medium text-tg-cloud">
                  {marketContext.sectorLabel} — Sektörel Pazar Analizi
                </p>
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <div className="text-[10px] text-tg-mist">Pazar Büyüklüğü</div>
                    <div className="font-serif text-lg font-semibold text-tg-snow">
                      {marketContext.demandFormatted}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-tg-mist">Türkiye Payı</div>
                    <div className="font-serif text-lg font-semibold text-tg-emerald">
                      %{marketContext.turkeySharePercent.toFixed(1)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-tg-mist">Ana Rakip</div>
                    <div className="text-sm font-medium text-tg-cloud">
                      {marketContext.topCompetitor}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-tg-mist">Rakip Payı</div>
                    <div className="text-sm font-medium text-tg-amber">
                      %{marketContext.topCompetitorShare.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Grid — Risk + Payment */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Risk Assessment */}
        <Card className="border-white/[0.06] bg-tg-slate/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
              <Shield className="size-4" />
              Risk Değerlendirmesi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Risk Score */}
            <div className="flex items-center gap-4">
              <div
                className={`flex size-16 items-center justify-center rounded-xl bg-${risk.color}/15`}
              >
                <span
                  className={`font-serif text-2xl font-bold text-${risk.color}`}
                >
                  {risk.overallScore.toFixed(1)}
                </span>
              </div>
              <div>
                <Badge
                  variant="outline"
                  className={`border-0 bg-${risk.color}/15 text-${risk.color}`}
                >
                  {risk.level} Risk
                </Badge>
                <p className="mt-1 text-xs text-tg-mist">10 üzerinden</p>
              </div>
            </div>

            {/* Factors */}
            <div className="space-y-2">
              {risk.factors.map((f) => (
                <div key={f.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-tg-mist">{f.label}</span>
                    <span className="text-tg-cloud">{f.detail}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full ${
                        f.score >= 60
                          ? "bg-tg-emerald"
                          : f.score >= 30
                            ? "bg-tg-amber"
                            : "bg-tg-rose"
                      }`}
                      style={{ width: `${f.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Insurance */}
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="flex items-start gap-2">
                <Shield className="mt-0.5 size-3.5 shrink-0 text-tg-mist" />
                <p className="text-xs leading-relaxed text-tg-mist">
                  {risk.insuranceRecommendation}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card className="border-white/[0.06] bg-tg-slate/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
              <CreditCard className="size-4" />
              Ödeme Yöntemi Önerileri
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {payment.map((p) => {
              const icon =
                p.suitability === "Önerilen" ? (
                  <CheckCircle2 className={`size-4 text-${p.color}`} />
                ) : p.suitability === "Riskli" ? (
                  <XCircle className={`size-4 text-${p.color}`} />
                ) : (
                  <Banknote className={`size-4 text-${p.color}`} />
                );

              return (
                <div
                  key={p.method}
                  className={`rounded-lg border px-4 py-3 ${
                    p.suitability === "Önerilen"
                      ? "border-tg-emerald/20 bg-tg-emerald/[0.04]"
                      : "border-white/[0.04] bg-white/[0.015]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {icon}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-tg-cloud">
                          {p.label}
                        </span>
                        <Badge
                          variant="outline"
                          className={`border-0 bg-${p.color}/15 text-[9px] font-semibold text-${p.color}`}
                        >
                          {p.suitability}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-tg-mist/60">
                        {p.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Grid — Shipping + Currency */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Shipping */}
        <Card className="border-white/[0.06] bg-tg-slate/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
              <Truck className="size-4" />
              Sevkiyat Önerisi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Best Day */}
            {shipping.bestDay && (
              <div className="rounded-lg bg-tg-emerald/[0.06] px-4 py-3">
                <div className="flex items-center gap-2">
                  <Ship className="size-4 text-tg-emerald" />
                  <span className="text-sm font-medium text-tg-emerald">
                    En uygun gün: {shipping.bestDayLabel}
                  </span>
                </div>
                <p className="mt-1 text-xs text-tg-mist/60">
                  {shipping.reason}
                </p>
              </div>
            )}

            {/* Transit Info */}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                <div className="font-serif text-lg font-semibold text-tg-snow">
                  ~{shipping.estimatedTransitDays} gün
                </div>
                <div className="text-[10px] text-tg-mist">Transit Süresi</div>
              </div>
              <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                <div className="text-sm font-semibold text-tg-snow">
                  {shipping.transportMode}
                </div>
                <div className="text-[10px] text-tg-mist">Taşıma Modu</div>
              </div>
            </div>

            <p className="text-xs text-tg-mist/60">
              {shipping.transportReason}
            </p>

            {/* Avoid Dates */}
            {shipping.avoidDates.length > 0 && (
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-tg-amber">
                  <AlertTriangle className="size-3" />
                  Kaçınılması gereken tarihler
                </div>
                <div className="space-y-1">
                  {shipping.avoidDates.slice(0, 5).map((d) => (
                    <div
                      key={d.date}
                      className="flex items-center justify-between rounded-md border border-white/[0.04] bg-white/[0.015] px-3 py-2 text-xs"
                    >
                      <span className="text-tg-cloud">
                        {new Date(d.date).toLocaleDateString("tr-TR", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                      <span className="text-tg-mist/50">{d.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Currency Strategy */}
        <Card className="border-white/[0.06] bg-tg-slate/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
              <TrendingUp className="size-4" />
              Döviz Stratejisi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Current Rate + Changes */}
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                <div className="font-serif text-lg font-semibold text-tg-snow">
                  {currency.currentRate.toFixed(2)}
                </div>
                <div className="text-[10px] text-tg-mist">{currency.pair}</div>
              </div>
              <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                <div
                  className={`font-serif text-lg font-semibold ${
                    currency.change7d >= 0 ? "text-tg-emerald" : "text-tg-rose"
                  }`}
                >
                  {currency.change7d >= 0 ? "+" : ""}
                  {currency.change7d.toFixed(1)}%
                </div>
                <div className="text-[10px] text-tg-mist">7 Gün</div>
              </div>
              <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                <div
                  className={`font-serif text-lg font-semibold ${
                    currency.change30d >= 0 ? "text-tg-emerald" : "text-tg-rose"
                  }`}
                >
                  {currency.change30d >= 0 ? "+" : ""}
                  {currency.change30d.toFixed(1)}%
                </div>
                <div className="text-[10px] text-tg-mist">30 Gün</div>
              </div>
            </div>

            {/* Volatility + Hedge */}
            <div className="flex items-center gap-3">
              <Badge
                variant="outline"
                className={`border-0 bg-${currency.hedgeColor}/15 text-${currency.hedgeColor}`}
              >
                {urgencyIcon[currency.hedgeUrgency]}
                <span className="ml-1.5">Hedge: {currency.hedgeUrgency}</span>
              </Badge>
              <Badge
                variant="outline"
                className="border-0 bg-white/[0.06] text-tg-mist"
              >
                Volatilite: {currency.volatility}
              </Badge>
            </div>

            {/* Recommendation */}
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="text-xs leading-relaxed text-tg-mist">
                {currency.recommendation}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customs */}
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
            <FileCheck2 className="size-4" />
            Gümrük & Belgeler
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Left — Info */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                  <div className="text-sm font-semibold text-tg-snow">
                    {customs.avgTariffRate}
                  </div>
                  <div className="text-[10px] text-tg-mist">Ortalama Tarife</div>
                </div>
                <div className="rounded-lg border border-white/[0.04] bg-white/[0.015] p-3 text-center">
                  <div className="font-serif text-lg font-semibold text-tg-snow">
                    ~{customs.estimatedClearanceDays} gün
                  </div>
                  <div className="text-[10px] text-tg-mist">Gümrükleme Süresi</div>
                </div>
              </div>

              {customs.tradeAgreement && (
                <div className="rounded-lg bg-tg-sky/[0.06] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <FileText className="size-4 text-tg-sky" />
                    <span className="text-sm font-medium text-tg-sky">
                      Ticaret Anlaşması
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-tg-mist/60">
                    {customs.tradeAgreement}
                  </p>
                </div>
              )}

              {/* Tips */}
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-tg-mist">
                  Dikkat Edilmesi Gerekenler
                </div>
                {customs.tips.map((tip, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-xs text-tg-mist/60"
                  >
                    <Info className="mt-0.5 size-3 shrink-0 text-tg-mist/40" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — Required Docs */}
            <div>
              <div className="mb-2 text-xs font-medium text-tg-mist">
                Gerekli Belgeler
              </div>
              <div className="space-y-1.5">
                {customs.requiredDocs.map((doc, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-2.5"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-tg-violet/10 text-[10px] font-bold text-tg-violet">
                      {i + 1}
                    </span>
                    <span className="text-sm text-tg-cloud">{doc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
        <span className="text-[11px] text-tg-mist/40">
          Veriler: World Bank, Frankfurter (ECB), Nager.Date, Open-Meteo, UN
          Comtrade, REST Countries
        </span>
        <div className="flex gap-2">
          <Link href={`/ulke/${country.code}`}>
            <Button variant="outline" size="sm" className="border-white/10 text-tg-cloud">
              Ülke Profiline Dön
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

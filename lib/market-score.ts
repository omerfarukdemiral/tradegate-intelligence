/**
 * Pazar Uygunluk Skoru (Market Fit Score) — 0-100
 *
 * KOBİ'nin sektörüne göre her ülkeye kişiselleştirilmiş skor.
 * Bileşenler:
 *   Pazar Büyüklüğü   %25  — Ülkenin bu HS kodundaki ithalatı
 *   Büyüme Trendi      %15  — 5 yıllık CAGR
 *   Rekabet Yoğunluğu  %15  — HHI (düşük = iyi)
 *   Risk Skoru          %20  — Governance risk (ters)
 *   Lojistik            %10  — LPI
 *   Ticaret Kolaylığı   %10  — Anlaşma + tarife
 *   Döviz Stabilitesi   %5   — 30 gün volatilite
 */

import type { MarketAnalysisData } from "@/lib/api/market-analysis";

export interface MarketScoreInput {
  marketData: MarketAnalysisData | null;
  riskScore: number; // 0-10 (10 = en riskli)
  lpiScore: number; // 0-5
  hasTradeAgreement: boolean;
  avgTariffPercent: number; // 0-100
  currencyVolatility30d: number; // yüzde (abs)
}

export interface MarketScoreResult {
  total: number; // 0-100
  level: "excellent" | "good" | "moderate" | "low";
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
}

// Ticaret anlaşması olan ülkeler (Türkiye ile)
const TRADE_AGREEMENT_COUNTRIES = new Set([
  // AB Gümrük Birliği
  "DE", "FR", "IT", "ES", "NL", "BE", "AT", "PL", "SE", "DK",
  "FI", "IE", "PT", "GR", "CZ", "RO", "BG", "HU", "SK", "HR",
  "SI", "LT", "LV", "EE", "CY", "MT", "LU",
  // STA'lar
  "GB", // UK-Turkey STA (2021)
  "KR", // Güney Kore STA
  "MY", // Malezya STA
  "SG", // Singapur STA
  "GE", // Gürcistan STA
  "BA", // Bosna-Hersek STA
  "RS", // Sırbistan STA
  "ME", // Karadağ STA
  "MK", // Kuzey Makedonya STA
  "AL", // Arnavutluk STA
  "CL", // Şili STA
  "MA", // Fas STA
  "TN", // Tunus STA
  "EG", // Mısır STA
  "JO", // Ürdün STA
  "LB", // Lübnan STA (askıda)
  "IL", // İsrail STA
  "PS", // Filistin STA
  "MU", // Mauritius STA
  "VE", // Venezuela STA (askıda)
]);

// Bölge bazlı ortalama tarife (%)
const REGIONAL_TARIFF: Record<string, number> = {
  europe: 0, // Gümrük Birliği
  middle_east: 8,
  asia: 12,
  africa: 15,
  americas: 10,
  cis: 10,
};

export function getRegionForCountry(code: string): string {
  const REGION_MAP: Record<string, string> = {
    // Avrupa
    DE: "europe", GB: "europe", FR: "europe", IT: "europe", ES: "europe",
    NL: "europe", BE: "europe", AT: "europe", PL: "europe", SE: "europe",
    DK: "europe", FI: "europe", IE: "europe", PT: "europe", GR: "europe",
    CZ: "europe", RO: "europe", BG: "europe", HU: "europe", SK: "europe",
    NO: "europe", CH: "europe", UA: "europe",
    // Orta Doğu
    IQ: "middle_east", AE: "middle_east", SA: "middle_east", IR: "middle_east",
    IL: "middle_east", JO: "middle_east", LB: "middle_east", KW: "middle_east",
    QA: "middle_east", BH: "middle_east", OM: "middle_east",
    // Asya
    CN: "asia", IN: "asia", JP: "asia", KR: "asia", TH: "asia",
    VN: "asia", MY: "asia", ID: "asia", SG: "asia", PK: "asia",
    BD: "asia", HK: "asia", AU: "asia",
    // Afrika
    EG: "africa", MA: "africa", TN: "africa", NG: "africa", KE: "africa",
    ZA: "africa", LY: "africa",
    // Amerika
    US: "americas", CA: "americas", MX: "americas", BR: "americas", AR: "americas",
    // BDT
    RU: "cis", AZ: "cis", GE: "cis", TM: "cis", UZ: "cis", KZ: "cis",
  };
  return REGION_MAP[code.toUpperCase()] ?? "asia";
}

export function hasTradeAgreementWith(code: string): boolean {
  return TRADE_AGREEMENT_COUNTRIES.has(code.toUpperCase());
}

export function getAvgTariff(code: string): number {
  if (hasTradeAgreementWith(code)) {
    const region = getRegionForCountry(code);
    if (region === "europe") return 0; // Gümrük birliği
    return Math.max(0, (REGIONAL_TARIFF[region] ?? 10) - 3); // STA indirimi
  }
  const region = getRegionForCountry(code);
  return REGIONAL_TARIFF[region] ?? 10;
}

/**
 * CAGR (Compound Annual Growth Rate) hesapla
 */
function calculateCAGR(
  trend: { year: number; importValue: number }[]
): number {
  if (trend.length < 2) return 0;

  const sorted = [...trend].sort((a, b) => a.year - b.year);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  if (first.importValue <= 0 || last.importValue <= 0) return 0;

  const years = last.year - first.year;
  if (years <= 0) return 0;

  return (Math.pow(last.importValue / first.importValue, 1 / years) - 1) * 100;
}

/**
 * HHI (Herfindahl–Hirschman Index) hesapla
 * 0-10000 arası. Düşük = rekabet dağınık = iyi.
 */
function calculateHHI(
  competitors: { share: number }[]
): number {
  if (competitors.length === 0) return 5000; // Bilinmiyor, orta varsay
  return competitors.reduce((sum, c) => sum + c.share * c.share, 0);
}

/**
 * Market Fit Score hesapla
 */
export function calculateMarketFitScore(
  input: MarketScoreInput
): MarketScoreResult {
  const { marketData, riskScore, lpiScore, currencyVolatility30d } = input;
  const hasAgreement = input.hasTradeAgreement;
  const avgTariff = input.avgTariffPercent;

  // 1. Pazar Büyüklüğü (%25)
  // $10B+ = 100, $1B = 70, $100M = 40, $10M = 20, $0 = 0
  let marketSizeScore = 0;
  if (marketData) {
    const imp = marketData.demand.totalImport;
    if (imp >= 10e9) marketSizeScore = 100;
    else if (imp >= 1e9) marketSizeScore = 70 + 30 * ((imp - 1e9) / 9e9);
    else if (imp >= 100e6) marketSizeScore = 40 + 30 * ((imp - 100e6) / 900e6);
    else if (imp >= 10e6) marketSizeScore = 20 + 20 * ((imp - 10e6) / 90e6);
    else if (imp > 0) marketSizeScore = 20 * (imp / 10e6);
  }

  // 2. Büyüme Trendi (%15)
  // CAGR: +20%+ = 100, +10% = 80, +5% = 60, 0% = 30, negatif = 0-30
  let growthScore = 0;
  if (marketData && marketData.trend.length >= 2) {
    const cagr = calculateCAGR(marketData.trend);
    if (cagr >= 20) growthScore = 100;
    else if (cagr >= 10) growthScore = 80 + 20 * ((cagr - 10) / 10);
    else if (cagr >= 5) growthScore = 60 + 20 * ((cagr - 5) / 5);
    else if (cagr >= 0) growthScore = 30 + 30 * (cagr / 5);
    else growthScore = Math.max(0, 30 + cagr * 3); // negatif CAGR
  }

  // 3. Rekabet Yoğunluğu (%15)
  // HHI: 0-1000 = düşük konsantrasyon (iyi), 1000-2500 = orta, 2500+ = yüksek (kötü)
  let competitionScore = 50;
  if (marketData && marketData.competitors.length > 0) {
    const hhi = calculateHHI(marketData.competitors);
    if (hhi < 1000) competitionScore = 80 + 20 * ((1000 - hhi) / 1000);
    else if (hhi < 2500) competitionScore = 40 + 40 * ((2500 - hhi) / 1500);
    else competitionScore = Math.max(0, 40 * ((5000 - hhi) / 2500));
  }

  // 4. Risk Skoru (%20)
  // riskScore 0-10. 0 = en iyi, 10 = en kötü.
  const riskInverted = Math.max(0, 100 - riskScore * 10);

  // 5. Lojistik (%10)
  // LPI 0-5. 5 = en iyi.
  const logisticsScore = Math.min(100, (lpiScore / 5) * 100);

  // 6. Ticaret Kolaylığı (%10)
  // Anlaşma + düşük tarife = yüksek skor
  let tradeEaseScore = 0;
  if (hasAgreement) tradeEaseScore += 60;
  tradeEaseScore += Math.max(0, (25 - avgTariff) * (40 / 25));
  tradeEaseScore = Math.min(100, tradeEaseScore);

  // 7. Döviz Stabilitesi (%5)
  // volatility < 2% = 100, 2-5% = 60-80, 5-10% = 20-60, > 10% = 0-20
  let currencyScore = 50;
  const vol = Math.abs(currencyVolatility30d);
  if (vol < 2) currencyScore = 100;
  else if (vol < 5) currencyScore = 60 + 40 * ((5 - vol) / 3);
  else if (vol < 10) currencyScore = 20 + 40 * ((10 - vol) / 5);
  else currencyScore = Math.max(0, 20 * ((20 - vol) / 10));

  // Ağırlıklı toplam
  const total = Math.round(
    marketSizeScore * 0.25 +
      growthScore * 0.15 +
      competitionScore * 0.15 +
      riskInverted * 0.2 +
      logisticsScore * 0.1 +
      tradeEaseScore * 0.1 +
      currencyScore * 0.05
  );

  // Level ve label
  let level: MarketScoreResult["level"];
  let label: string;
  let color: string;

  if (total >= 80) {
    level = "excellent";
    label = "Mükemmel Uyum";
    color = "tg-emerald";
  } else if (total >= 60) {
    level = "good";
    label = "İyi Uyum";
    color = "tg-sky";
  } else if (total >= 40) {
    level = "moderate";
    label = "Orta Uyum";
    color = "tg-amber";
  } else {
    level = "low";
    label = "Düşük Uyum";
    color = "tg-rose";
  }

  return {
    total,
    level,
    label,
    color,
    breakdown: {
      marketSize: Math.round(marketSizeScore),
      growth: Math.round(growthScore),
      competition: Math.round(competitionScore),
      risk: Math.round(riskInverted),
      logistics: Math.round(logisticsScore),
      tradeEase: Math.round(tradeEaseScore),
      currencyStability: Math.round(currencyScore),
    },
  };
}

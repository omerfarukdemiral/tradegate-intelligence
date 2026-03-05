/**
 * İhracat Aksiyon Motoru — Ülke verilerinden aksiyon önerileri üretir
 *
 * Veri kaynakları:
 * - World Bank (ekonomi, risk, LPI)
 * - Frankfurter (döviz)
 * - Nager.Date (tatil, iş günü)
 * - Open-Meteo (hava)
 * - UN Comtrade (ticaret)
 * - REST Countries (genel bilgi)
 */

import type { CountryEconomicData } from "@/lib/api/world-bank";
import type { WeatherData } from "@/lib/api/open-meteo";
import type { PublicHoliday } from "@/lib/api/nager-date";
import type { CurrencyTimePoint } from "@/lib/api/frankfurter";

// ─── Types ───

export interface PaymentRecommendation {
  method: string;
  label: string;
  description: string;
  suitability: "Önerilen" | "Alternatif" | "Riskli";
  color: string;
}

export interface TransitRouteInfo {
  mode: string;
  days: number;
  reason: string;
  costLevel: string;
  portOrBorder?: string;
}

export interface ShippingRecommendation {
  bestDay: string | null;
  bestDayLabel: string;
  reason: string;
  avoidDates: { date: string; reason: string }[];
  estimatedTransitDays: number;
  transportMode: string;
  transportReason: string;
  primaryRoute: TransitRouteInfo;
  alternativeRoutes: TransitRouteInfo[];
}

export interface CurrencyStrategy {
  pair: string;
  currentRate: number;
  change7d: number;
  change30d: number;
  volatility: "Düşük" | "Orta" | "Yüksek";
  recommendation: string;
  hedgeUrgency: "Acil" | "Normal" | "Bekle";
  hedgeColor: string;
}

export interface CustomsEstimate {
  avgTariffRate: string;
  tradeAgreement: string | null;
  requiredDocs: string[];
  estimatedClearanceDays: number;
  tips: string[];
  tariffSource?: string;       // Veri kaynağı (WITS, TARIC, Tahmin)
  mfnRate?: number | null;     // MFN oranı
  effectiveRate?: number;       // Fiili uygulanan oran
  isCustomsUnion?: boolean;     // AB GB kapsamında mı
}

export interface RiskAssessment {
  overallScore: number;
  level: string;
  color: string;
  factors: { label: string; score: number; detail: string }[];
  insuranceRecommendation: string;
}

export interface ActionCardData {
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
}

// ─── Payment Method Logic ───

const PAYMENT_METHODS = [
  {
    method: "LC",
    label: "Akreditif (Letter of Credit)",
    riskThreshold: 4,
    description:
      "Banka garantili ödeme. Yüksek riskli ülkeler için en güvenli yöntem.",
  },
  {
    method: "TT",
    label: "Havale (Telegraphic Transfer)",
    riskThreshold: 6,
    description:
      "Doğrudan banka havalesi. Düşük-orta riskli ülkelerde yaygın ve hızlı.",
  },
  {
    method: "DP",
    label: "Vesaik Mukabili (Documents against Payment)",
    riskThreshold: 5,
    description:
      "Belge karşılığı ödeme. Orta risk seviyesinde dengeli bir seçenek.",
  },
  {
    method: "CAD",
    label: "Peşin Ödeme (Cash in Advance)",
    riskThreshold: 3,
    description:
      "Sevkiyat öncesi tam ödeme. Yeni müşteriler veya yüksek riskli pazarlar için.",
  },
  {
    method: "OA",
    label: "Açık Hesap (Open Account)",
    riskThreshold: 8,
    description:
      "Sevkiyat sonrası ödeme. Sadece düşük riskli, güvenilir partnerlere.",
  },
];

export function generatePaymentRecommendations(
  riskScore: number
): PaymentRecommendation[] {
  // Risk düşükse (0-3): OA/TT önerilen, LC alternatif
  // Risk orta (3-6): TT/DP önerilen, LC alternatif
  // Risk yüksek (6+): LC/CAD önerilen, diğerleri riskli

  return PAYMENT_METHODS.map((pm) => {
    let suitability: PaymentRecommendation["suitability"];
    let color: string;

    if (riskScore <= 3) {
      // Düşük risk
      if (pm.method === "TT" || pm.method === "OA") {
        suitability = "Önerilen";
        color = "tg-emerald";
      } else if (pm.method === "DP") {
        suitability = "Alternatif";
        color = "tg-amber";
      } else {
        suitability = "Alternatif";
        color = "tg-amber";
      }
    } else if (riskScore <= 6) {
      // Orta risk
      if (pm.method === "LC" || pm.method === "DP") {
        suitability = "Önerilen";
        color = "tg-emerald";
      } else if (pm.method === "TT") {
        suitability = "Alternatif";
        color = "tg-amber";
      } else if (pm.method === "OA") {
        suitability = "Riskli";
        color = "tg-rose";
      } else {
        suitability = "Alternatif";
        color = "tg-amber";
      }
    } else {
      // Yüksek risk
      if (pm.method === "LC" || pm.method === "CAD") {
        suitability = "Önerilen";
        color = "tg-emerald";
      } else if (pm.method === "DP") {
        suitability = "Alternatif";
        color = "tg-amber";
      } else {
        suitability = "Riskli";
        color = "tg-rose";
      }
    }

    return {
      method: pm.method,
      label: pm.label,
      description: pm.description,
      suitability,
      color,
    };
  }).sort((a, b) => {
    const order = { Önerilen: 0, Alternatif: 1, Riskli: 2 };
    return order[a.suitability] - order[b.suitability];
  });
}

// ─── Shipping Logic ───

import { getTransitRoutes, getRecommendedRoute } from "@/lib/data/transit-routes";

export function generateShippingRecommendation(
  countryCode: string,
  weather: WeatherData | null,
  holidays: PublicHoliday[],
  _businessDays: number
): ShippingRecommendation {
  const allRoutes = getTransitRoutes(countryCode);
  const recommended = getRecommendedRoute(countryCode);
  const alternatives = allRoutes
    .filter((r) => r !== recommended)
    .map((r) => ({
      mode: r.mode,
      days: r.days,
      reason: r.reason,
      costLevel: r.costLevel,
      portOrBorder: r.portOrBorder,
    }));

  // Tatil tarihlerini avoidDates olarak işaretle (30 gün içindeki)
  const now = new Date();
  const thirtyDaysLater = new Date();
  thirtyDaysLater.setDate(now.getDate() + 30);

  const avoidDates = holidays
    .filter((h) => {
      const d = new Date(h.date);
      return d >= now && d <= thirtyDaysLater;
    })
    .map((h) => ({
      date: h.date,
      reason: `${h.localName} (resmi tatil)`,
    }));

  // En iyi gün: weather bestDay veya tatilsiz ilk iş günü
  const bestDay = weather?.bestDay ?? null;
  let bestDayLabel = "Belirlenemedi";
  let reason = "Hava durumu verisi bulunamadı";

  if (weather?.bestDay) {
    bestDayLabel = new Date(weather.bestDay).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      weekday: "long",
    });
    const bestWindow = weather.shippingWindows.find(
      (w) => w.date === weather.bestDay
    );
    reason = bestWindow
      ? `${bestWindow.reason} (Skor: ${bestWindow.score}/100)`
      : "Hava koşulları uygun";
  }

  return {
    bestDay,
    bestDayLabel,
    reason,
    avoidDates,
    estimatedTransitDays: recommended.days,
    transportMode: recommended.mode,
    transportReason: recommended.reason,
    primaryRoute: {
      mode: recommended.mode,
      days: recommended.days,
      reason: recommended.reason,
      costLevel: recommended.costLevel,
      portOrBorder: recommended.portOrBorder,
    },
    alternativeRoutes: alternatives,
  };
}

// ─── Currency Strategy ───

export function generateCurrencyStrategy(
  currencyCode: string,
  trendData: CurrencyTimePoint[],
  change7d: number | null,
  change30d: number | null
): CurrencyStrategy {
  const currentRate = trendData.length > 0 ? trendData[trendData.length - 1].rate : 0;

  // Volatilite: 30d değişimin mutlak değerine göre
  const absChange30d = Math.abs(change30d ?? 0);
  let volatility: CurrencyStrategy["volatility"];
  if (absChange30d < 2) volatility = "Düşük";
  else if (absChange30d < 5) volatility = "Orta";
  else volatility = "Yüksek";

  // Hedge aciliyeti
  let hedgeUrgency: CurrencyStrategy["hedgeUrgency"];
  let hedgeColor: string;
  let recommendation: string;

  if (volatility === "Yüksek") {
    hedgeUrgency = "Acil";
    hedgeColor = "tg-rose";
    recommendation = `${currencyCode}/TRY paritesinde son 30 günde %${absChange30d.toFixed(1)} dalgalanma var. Forward kontrat veya opsiyon ile kur riskini hemen kilitleyin.`;
  } else if (volatility === "Orta") {
    hedgeUrgency = "Normal";
    hedgeColor = "tg-amber";
    recommendation = `${currencyCode}/TRY paritesi orta düzey dalgalanma gösteriyor. Büyük siparişlerde forward kontrat değerlendirin.`;
  } else {
    hedgeUrgency = "Bekle";
    hedgeColor = "tg-emerald";
    recommendation = `${currencyCode}/TRY paritesi stabil seyrediyor. Mevcut kur seviyesini değerlendirin, acil hedge gerekmiyor.`;
  }

  return {
    pair: `${currencyCode}/TRY`,
    currentRate,
    change7d: change7d ?? 0,
    change30d: change30d ?? 0,
    volatility,
    recommendation,
    hedgeUrgency,
    hedgeColor,
  };
}

// ─── Customs Estimate ───

import type { TariffSummary } from "@/lib/api/wits-tariff";

// Fallback bölgesel tarife tahminleri (WITS verisi bulunamazsa)
const REGION_TARIFFS_FALLBACK: Record<string, string> = {
  Europe: "%0-5 (Gümrük Birliği kapsamı)",
  Asia: "%5-15 (ülkeye göre değişir)",
  Africa: "%5-20 (ülkeye göre değişir)",
  Americas: "%5-25 (ülkeye göre değişir)",
  Oceania: "%5-10",
};

/**
 * Gümrük tahmini oluştur
 * tariffData varsa WITS gerçek verisini kullan, yoksa bölgesel tahmine düş
 */
export function generateCustomsEstimate(
  countryCode: string,
  region: string,
  tariffData?: TariffSummary | null
): CustomsEstimate {
  // Tahmini gümrükleme süresi
  let estimatedClearanceDays = 3;
  if (region === "Africa" || region === "Americas") estimatedClearanceDays = 5;
  if (countryCode === "IQ" || countryCode === "IR") estimatedClearanceDays = 7;

  // WITS gerçek tarife verisi varsa, onu kullan
  if (tariffData) {
    return {
      avgTariffRate: tariffData.effectiveRateLabel,
      tradeAgreement: tariffData.tradeAgreement,
      requiredDocs: tariffData.requiredDocs,
      estimatedClearanceDays,
      tips: tariffData.tips,
      tariffSource: tariffData.source,
      mfnRate: tariffData.mfnRate,
      effectiveRate: tariffData.effectiveRate,
      isCustomsUnion: tariffData.isCustomsUnion,
    };
  }

  // Fallback: bölgesel tahmin
  const avgTariffRate = REGION_TARIFFS_FALLBACK[region] ?? "%5-15";
  const tips = [
    "Sevkiyattan önce GTİP kodunu doğrulayın — yanlış kod ceza riskine yol açar.",
    "Menşe şahadetnamesi orijinal nüsha gereklidir, fotokopi kabul edilmez.",
  ];
  const requiredDocs = [
    "Ticari Fatura (Commercial Invoice)",
    "Çeki Listesi (Packing List)",
    "Konşimento / CMR (Bill of Lading / Waybill)",
    "Menşe Şahadetnamesi (Certificate of Origin)",
    region === "Europe"
      ? "A.TR Dolaşım Belgesi (AB ülkeleri için)"
      : "EUR.1 Dolaşım Belgesi (STA varsa)",
  ];

  return {
    avgTariffRate,
    tradeAgreement: null,
    requiredDocs,
    estimatedClearanceDays,
    tips,
    tariffSource: "Bölgesel tahmin (kesin oran için sektör profili gerekli)",
  };
}

// ─── Risk Assessment ───

export function generateRiskAssessment(
  economic: CountryEconomicData
): RiskAssessment {
  const score = economic.riskScore;
  const level = economic.riskLevel;
  const color =
    level === "Düşük"
      ? "tg-emerald"
      : level === "Orta"
        ? "tg-amber"
        : "tg-rose";

  const factors: RiskAssessment["factors"] = [];

  if (economic.governance.politicalStability !== null) {
    const ps = economic.governance.politicalStability;
    factors.push({
      label: "Siyasi İstikrar",
      score: Math.round(ps),
      detail:
        ps >= 60
          ? "Stabil"
          : ps >= 30
            ? "Orta düzey risk"
            : "Yüksek risk",
    });
  }

  if (economic.governance.corruption !== null) {
    const cc = economic.governance.corruption;
    factors.push({
      label: "Yolsuzluk Kontrolü",
      score: Math.round(cc),
      detail:
        cc >= 60
          ? "İyi kontrol"
          : cc >= 30
            ? "Geliştirilmeli"
            : "Zayıf kontrol",
    });
  }

  if (economic.governance.regulatory !== null) {
    const rq = economic.governance.regulatory;
    factors.push({
      label: "Düzenleyici Kalite",
      score: Math.round(rq),
      detail:
        rq >= 60
          ? "Güçlü düzenleme"
          : rq >= 30
            ? "Orta düzey"
            : "Zayıf düzenleme",
    });
  }

  if (economic.governance.ruleOfLaw !== null) {
    const rl = economic.governance.ruleOfLaw;
    factors.push({
      label: "Hukukun Üstünlüğü",
      score: Math.round(rl),
      detail:
        rl >= 60
          ? "Güçlü hukuk sistemi"
          : rl >= 30
            ? "Orta düzey"
            : "Zayıf hukuk sistemi",
    });
  }

  let insuranceRecommendation: string;
  if (score <= 3) {
    insuranceRecommendation =
      "Standart nakliye sigortası yeterli. İhracat kredi sigortası opsiyonel.";
  } else if (score <= 6) {
    insuranceRecommendation =
      "İhracat kredi sigortası (Türk Eximbank) tavsiye edilir. Alacak sigortası değerlendirin.";
  } else {
    insuranceRecommendation =
      "İhracat kredi sigortası zorunlu düzeyde tavsiye. Türk Eximbank kısa vadeli sigorta + alacak sigortası alın.";
  }

  return {
    overallScore: score,
    level,
    color,
    factors,
    insuranceRecommendation,
  };
}

// ─── Summary Generator ───

export function generateSummary(data: {
  countryName: string;
  riskLevel: string;
  paymentMethod: string;
  shippingBestDay: string;
  currencyVolatility: string;
  hedgeUrgency: string;
  transitDays: number;
}): string {
  return `${data.countryName}'e ihracat için ${data.riskLevel.toLowerCase()} risk seviyesi tespit edildi. ` +
    `Önerilen ödeme yöntemi: ${data.paymentMethod}. ` +
    `En uygun sevkiyat tarihi: ${data.shippingBestDay} (tahmini ${data.transitDays} gün transit). ` +
    `Döviz volatilitesi ${data.currencyVolatility.toLowerCase()} — hedge aciliyeti: ${data.hedgeUrgency.toLowerCase()}.`;
}

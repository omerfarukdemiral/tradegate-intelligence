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

export interface ShippingRecommendation {
  bestDay: string | null;
  bestDayLabel: string;
  reason: string;
  avoidDates: { date: string; reason: string }[];
  estimatedTransitDays: number;
  transportMode: string;
  transportReason: string;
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

// Ülkelere göre tahmini transit süreleri (Türkiye'den)
const TRANSIT_ESTIMATES: Record<string, { days: number; mode: string; reason: string }> = {
  DE: { days: 5, mode: "Karayolu / Demiryolu", reason: "Avrupa karayolu ağı ile doğrudan bağlantı" },
  GB: { days: 7, mode: "Deniz + Karayolu", reason: "Kanal geçişi gerekli, ro-ro tercih edilir" },
  IQ: { days: 3, mode: "Karayolu", reason: "Habur sınır kapısı üzerinden kısa mesafe" },
  IT: { days: 4, mode: "Karayolu / Denizyolu", reason: "Mersin-Trieste hattı veya karayolu" },
  US: { days: 18, mode: "Denizyolu", reason: "Transatlantik konteyner hattı" },
  FR: { days: 5, mode: "Karayolu / Denizyolu", reason: "Avrupa kara hattı veya Akdeniz rotası" },
  AE: { days: 8, mode: "Denizyolu", reason: "Mersin-Cebel Ali konteyner hattı" },
  SA: { days: 10, mode: "Denizyolu", reason: "Cidde/Dammam limanlarına konteyner" },
  ES: { days: 6, mode: "Karayolu / Denizyolu", reason: "Akdeniz rotası veya karayolu" },
  NL: { days: 6, mode: "Karayolu / Denizyolu", reason: "Rotterdam limanı — Avrupa'nın hub'ı" },
  CN: { days: 25, mode: "Denizyolu", reason: "Uzak Doğu konteyner hattı" },
  RU: { days: 10, mode: "Karayolu / Denizyolu", reason: "Novorossiysk limanı veya karayolu" },
  EG: { days: 5, mode: "Denizyolu", reason: "İskenderiye limanına kısa deniz rotası" },
};

const DEFAULT_TRANSIT = { days: 12, mode: "Denizyolu", reason: "Standart konteyner hattı" };

export function generateShippingRecommendation(
  countryCode: string,
  weather: WeatherData | null,
  holidays: PublicHoliday[],
  _businessDays: number
): ShippingRecommendation {
  const transit = TRANSIT_ESTIMATES[countryCode] ?? DEFAULT_TRANSIT;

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
    estimatedTransitDays: transit.days,
    transportMode: transit.mode,
    transportReason: transit.reason,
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

// Bölgeye göre gümrük bilgileri
const TRADE_AGREEMENTS: Record<string, string> = {
  DE: "Türkiye-AB Gümrük Birliği (sanayi ürünleri %0)",
  FR: "Türkiye-AB Gümrük Birliği (sanayi ürünleri %0)",
  IT: "Türkiye-AB Gümrük Birliği (sanayi ürünleri %0)",
  ES: "Türkiye-AB Gümrük Birliği (sanayi ürünleri %0)",
  NL: "Türkiye-AB Gümrük Birliği (sanayi ürünleri %0)",
  GB: "Türkiye-Birleşik Krallık STA (2021)",
  EG: "Türkiye-Mısır STA",
  SA: "OIC/D-8 Tercihli Ticaret",
  AE: "BAE-Türkiye CEPA (2024)",
  KR: "Türkiye-Güney Kore STA",
  MY: "Türkiye-Malezya STA",
  SG: "Türkiye-Singapur STA",
};

const REGION_TARIFFS: Record<string, string> = {
  Europe: "%0-5 (Gümrük Birliği kapsamı)",
  Asia: "%5-15 (ülkeye göre değişir)",
  Africa: "%5-20 (ülkeye göre değişir)",
  Americas: "%5-25 (ülkeye göre değişir)",
  Oceania: "%5-10",
};

const COMMON_DOCS = [
  "Ticari Fatura (Commercial Invoice)",
  "Çeki Listesi (Packing List)",
  "Konşimento / CMR (Bill of Lading / Waybill)",
  "Menşe Şahadetnamesi (Certificate of Origin)",
  "A.TR Dolaşım Belgesi (AB ülkeleri için)",
];

export function generateCustomsEstimate(
  countryCode: string,
  region: string
): CustomsEstimate {
  const tradeAgreement = TRADE_AGREEMENTS[countryCode] ?? null;
  const avgTariffRate = REGION_TARIFFS[region] ?? "%5-15";

  const requiredDocs = [...COMMON_DOCS];
  if (!tradeAgreement?.includes("AB")) {
    // AB dışı ülkeler için A.TR yerine EUR.1
    requiredDocs[requiredDocs.length - 1] =
      "EUR.1 Dolaşım Belgesi (STA varsa)";
  }

  // Tahmini gümrükleme süresi
  let estimatedClearanceDays = 3;
  if (region === "Africa" || region === "Americas") estimatedClearanceDays = 5;
  if (countryCode === "IQ" || countryCode === "IR") estimatedClearanceDays = 7;

  const tips: string[] = [];
  if (tradeAgreement) {
    tips.push(
      `${tradeAgreement} — tercihli tarife uygulanabilir.`
    );
  }
  if (region === "Europe") {
    tips.push(
      "AB Gümrük Birliği kapsamında sanayi ürünlerinde sıfır gümrük vergisi."
    );
  }
  tips.push(
    "Sevkiyattan önce GTİP kodunu doğrulayın — yanlış kod ceza riskine yol açar."
  );
  tips.push(
    "Menşe şahadetnamesi orijinal nüsha gereklidir, fotokopi kabul edilmez."
  );

  return {
    avgTariffRate,
    tradeAgreement,
    requiredDocs,
    estimatedClearanceDays,
    tips,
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

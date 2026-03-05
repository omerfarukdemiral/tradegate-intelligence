/**
 * Sektörel Pazar Analizi — UN Comtrade API v1
 *
 * HS kodu bazında hedef ülkenin ithalat verileri,
 * Türkiye'nin pazar payı ve rakip ülkeleri getirir.
 */

import { cached, TTL } from "@/lib/cache";

const COMTRADE_KEY = process.env.COMTRADE_API_KEY;
const BASE_URL = COMTRADE_KEY
  ? "https://comtradeapi.un.org/data/v1/get/C/A/HS"
  : "https://comtradeapi.un.org/public/v1/preview/C/A/HS";
const TURKEY_CODE = "792";

// Top global exporters by M49 (covers ~85% of world trade)
const TOP_EXPORTER_M49 = [
  "156", "276", "380", "356", "842", "250", "704", "528", "724", "056",
  "410", "392", "764", "050", "616", "826", "360", "458", "484", "076",
  "643", "818", "784", "682", "368", "792", "710", "504", "400",
];

// ISO Alpha-2 → UN M49 mapping
const COUNTRY_M49: Record<string, string> = {
  DE: "276", GB: "826", IQ: "368", IT: "380", US: "842",
  FR: "250", AE: "784", SA: "682", ES: "724", NL: "528",
  CN: "156", RU: "643", EG: "818", IR: "364", IL: "376",
  PL: "616", RO: "642", BG: "100", GR: "300", BR: "076",
  IN: "356", JP: "392", KR: "410", AU: "036", CA: "124",
  MX: "484", AR: "032", ZA: "710", NG: "566", KE: "404",
  MA: "504", TN: "788", LY: "434", JO: "400", LB: "422",
  KW: "414", QA: "634", BH: "048", OM: "512", PK: "586",
  BD: "050", TH: "764", VN: "704", MY: "458", ID: "360",
  SG: "702", HK: "344", SE: "752", AT: "040", BE: "056",
  CZ: "203", DK: "208", FI: "246", HU: "348", IE: "372",
  NO: "578", PT: "620", SK: "703", CH: "756", UA: "804",
  AZ: "031", GE: "268", TM: "795", UZ: "860", KZ: "398",
};

// M49 → ISO Alpha-2 (ters mapping, rakip ülke bayrakları için)
const M49_TO_ISO: Record<string, string> = {};
for (const [iso, m49] of Object.entries(COUNTRY_M49)) {
  M49_TO_ISO[m49] = iso;
}

// M49 → Country name (Türkçe, en çok kullanılanlar)
const M49_NAMES: Record<string, string> = {
  "156": "Çin", "276": "Almanya", "380": "İtalya", "356": "Hindistan",
  "826": "İngiltere", "842": "ABD", "250": "Fransa", "724": "İspanya",
  "528": "Hollanda", "616": "Polonya", "056": "Belçika", "410": "G. Kore",
  "704": "Vietnam", "764": "Tayland", "050": "Bangladeş", "392": "Japonya",
  "036": "Avustralya", "076": "Brezilya", "124": "Kanada", "643": "Rusya",
  "818": "Mısır", "784": "BAE", "682": "S. Arabistan", "368": "Irak",
  "792": "Türkiye", "360": "Endonezya", "458": "Malezya", "586": "Pakistan",
  "710": "G. Afrika", "484": "Meksika", "032": "Arjantin", "504": "Fas",
  "400": "Ürdün", "376": "İsrail", "642": "Romanya", "100": "Bulgaristan",
  "300": "Yunanistan", "040": "Avusturya", "203": "Çekya", "348": "Macaristan",
  "752": "İsveç", "208": "Danimarka", "578": "Norveç", "246": "Finlandiya",
  "756": "İsviçre", "620": "Portekiz", "372": "İrlanda", "702": "Singapur",
  "344": "Hong Kong", "804": "Ukrayna",
};

export interface MarketDemand {
  totalImport: number;
  formatted: string;
  year: number;
  hsCode: string;
}

export interface TurkeyShare {
  exportValue: number;
  sharePercent: number;
  rank: number;
  formatted: string;
}

export interface CompetitorCountry {
  countryCode: string;
  countryName: string;
  flag: string;
  value: number;
  share: number;
  formatted: string;
  isTurkey: boolean;
}

export interface MarketTrendPoint {
  year: number;
  importValue: number;
}

export interface MarketAnalysisData {
  countryCode: string;
  countryName: string;
  hsCode: string;
  demand: MarketDemand;
  turkeyShare: TurkeyShare;
  competitors: CompetitorCountry[];
  trend: MarketTrendPoint[];
}

function formatValue(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

function countryFlag(iso: string): string {
  if (!iso || iso.length !== 2) return "🏳️";
  return String.fromCodePoint(
    ...iso.toUpperCase().split("").map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)
  );
}

/**
 * Hedef ülkenin belirli bir HS kodundaki toplam ithalatını al
 * (Ülke = reporter, flow = import, HS kodu filtresi)
 */
async function fetchMarketDemand(
  countryCode: string,
  hsCode: string
): Promise<MarketDemand | null> {
  const m49 = COUNTRY_M49[countryCode.toUpperCase()];
  if (!m49) return null;

  const currentYear = new Date().getFullYear();
  const periods = `${currentYear - 1},${currentYear - 2}`;

  const authParam = COMTRADE_KEY ? `&subscription-key=${COMTRADE_KEY}` : "";
  // Hedef ülkenin bu HS kodunda toplam ithalatı (partnerCode=0 = World)
  const url = `${BASE_URL}?reporterCode=${m49}&partnerCode=0&period=${periods}&flowCode=M&cmdCode=${hsCode}&includeDesc=TRUE${authParam}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 * 7 },
      headers: { Accept: "application/json" },
    });

    if (!res.ok) return null;

    const json = await res.json();
    const data = json.data;
    if (!data || !Array.isArray(data) || data.length === 0) return null;

    // En güncel yılın verisini al
    let maxYear = 0;
    let totalImport = 0;

    for (const row of data) {
      if (row.period > maxYear) {
        maxYear = row.period;
        totalImport = row.primaryValue || 0;
      }
    }

    return {
      totalImport,
      formatted: formatValue(totalImport),
      year: maxYear,
      hsCode,
    };
  } catch {
    return null;
  }
}

/**
 * Türkiye'nin hedef ülkeye bu HS kodundaki ihracatını al
 */
async function fetchTurkeyExport(
  countryCode: string,
  hsCode: string
): Promise<{ value: number; year: number } | null> {
  const m49 = COUNTRY_M49[countryCode.toUpperCase()];
  if (!m49) return null;

  const currentYear = new Date().getFullYear();
  const periods = `${currentYear - 1},${currentYear - 2}`;

  const authParam = COMTRADE_KEY ? `&subscription-key=${COMTRADE_KEY}` : "";
  const url = `${BASE_URL}?reporterCode=${TURKEY_CODE}&partnerCode=${m49}&period=${periods}&flowCode=X&cmdCode=${hsCode}&includeDesc=TRUE${authParam}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 * 7 },
      headers: { Accept: "application/json" },
    });

    if (!res.ok) return null;

    const json = await res.json();
    const data = json.data;
    if (!data || !Array.isArray(data) || data.length === 0) return null;

    let maxYear = 0;
    let exportValue = 0;

    for (const row of data) {
      if (row.period > maxYear) {
        maxYear = row.period;
        exportValue = row.primaryValue || 0;
      }
    }

    return { value: exportValue, year: maxYear };
  } catch {
    return null;
  }
}

/**
 * Hedef ülkeye bu HS kodunu en çok ihraç eden ülkeleri al
 * (reporter = hedef ülke, flow = import)
 *
 * Subscription key varsa: partnerCode=all ile tek sorgu
 * Yoksa: Top global exporters'ı virgülle sorgu
 */
async function fetchCompetitors(
  countryCode: string,
  hsCode: string
): Promise<CompetitorCountry[]> {
  const m49 = COUNTRY_M49[countryCode.toUpperCase()];
  if (!m49) return [];

  const currentYear = new Date().getFullYear();
  const authParam = COMTRADE_KEY ? `&subscription-key=${COMTRADE_KEY}` : "";

  // Subscription key varsa tüm partnerleri tek sorguda al
  // Yoksa bilinen top exporters'ı virgülle sorgula
  const partnerParam = COMTRADE_KEY
    ? "all"
    : TOP_EXPORTER_M49.filter((c) => c !== m49).join(",");

  const url = `${BASE_URL}?reporterCode=${m49}&partnerCode=${partnerParam}&period=${currentYear - 1},${currentYear - 2}&flowCode=M&cmdCode=${hsCode}&includeDesc=TRUE${authParam}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 * 7 },
      headers: { Accept: "application/json" },
    });

    if (!res.ok) return [];

    const json = await res.json();
    const data = json.data;
    if (!data || !Array.isArray(data)) return [];

    // En son yılı bul
    let maxYear = 0;
    for (const row of data) {
      if (row.period > maxYear) maxYear = row.period;
    }

    // Partner bazında grupla (World ve bilinmeyenleri çıkar, sadece en son yıl)
    const partnerMap = new Map<string, number>();
    for (const row of data) {
      if (row.period !== maxYear) continue;
      const pc = String(row.partnerCode);
      if (pc === "0" || pc === "899" || pc === "896") continue; // World, Areas NES
      const existing = partnerMap.get(pc) || 0;
      partnerMap.set(pc, existing + (row.primaryValue || 0));
    }

    // Toplam hesapla
    const totalImport = Array.from(partnerMap.values()).reduce(
      (sum, v) => sum + v,
      0
    );

    // Sırala ve top 10 al
    const sorted = Array.from(partnerMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    return sorted.map(([partnerM49, value]) => {
      const iso = M49_TO_ISO[partnerM49] || "";
      return {
        countryCode: iso,
        countryName:
          M49_NAMES[partnerM49] || iso || `Ülke-${partnerM49}`,
        flag: countryFlag(iso),
        value,
        share:
          totalImport > 0
            ? Math.round((value / totalImport) * 1000) / 10
            : 0,
        formatted: formatValue(value),
        isTurkey: partnerM49 === TURKEY_CODE,
      };
    });
  } catch {
    return [];
  }
}

/**
 * 5 yıllık ithalat trendi al
 */
async function fetchMarketTrend(
  countryCode: string,
  hsCode: string
): Promise<MarketTrendPoint[]> {
  const m49 = COUNTRY_M49[countryCode.toUpperCase()];
  if (!m49) return [];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 5 + i);
  const periodStr = years.join(",");

  const authParam = COMTRADE_KEY ? `&subscription-key=${COMTRADE_KEY}` : "";
  const url = `${BASE_URL}?reporterCode=${m49}&partnerCode=0&period=${periodStr}&flowCode=M&cmdCode=${hsCode}&includeDesc=TRUE${authParam}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 * 7 },
      headers: { Accept: "application/json" },
    });

    if (!res.ok) return [];

    const json = await res.json();
    const data = json.data;
    if (!data || !Array.isArray(data)) return [];

    const yearMap = new Map<number, number>();
    for (const row of data) {
      const existing = yearMap.get(row.period) || 0;
      yearMap.set(row.period, existing + (row.primaryValue || 0));
    }

    return Array.from(yearMap.entries())
      .map(([year, importValue]) => ({ year, importValue }))
      .sort((a, b) => a.year - b.year);
  } catch {
    return [];
  }
}

/**
 * Ana fonksiyon: Hedef ülke + HS kodu için tam pazar analizi
 */
export async function getMarketAnalysis(
  countryCode: string,
  hsCode: string
): Promise<MarketAnalysisData | null> {
  const cacheKey = `market-analysis:${countryCode}:${hsCode}`;

  return cached(cacheKey, TTL.LONG, async () => {
    // Paralel olarak tüm verileri çek
    const [demand, turkeyExport, competitors, trend] = await Promise.all([
      fetchMarketDemand(countryCode, hsCode),
      fetchTurkeyExport(countryCode, hsCode),
      fetchCompetitors(countryCode, hsCode),
      fetchMarketTrend(countryCode, hsCode),
    ]);

    // Türkiye'nin payını ve sıralamasını hesapla
    let sharePercent = 0;
    let rank = 0;

    if (demand && turkeyExport && demand.totalImport > 0) {
      sharePercent =
        Math.round((turkeyExport.value / demand.totalImport) * 1000) / 10;
    }

    // Rakipler listesinde Türkiye'nin sırasını bul
    const turkeyInList = competitors.find((c) => c.isTurkey);
    if (turkeyInList) {
      rank = competitors.indexOf(turkeyInList) + 1;
    } else if (turkeyExport && turkeyExport.value > 0) {
      // Rakip listesinde yoksa, sırasını tahmin et
      const lowerCount = competitors.filter(
        (c) => c.value > turkeyExport.value
      ).length;
      rank = lowerCount + 1;
    }

    const countryName =
      M49_NAMES[COUNTRY_M49[countryCode.toUpperCase()] ?? ""] ?? countryCode;

    return {
      countryCode: countryCode.toUpperCase(),
      countryName,
      hsCode,
      demand: demand ?? {
        totalImport: 0,
        formatted: "$0",
        year: new Date().getFullYear() - 1,
        hsCode,
      },
      turkeyShare: {
        exportValue: turkeyExport?.value ?? 0,
        sharePercent,
        rank: rank || 0,
        formatted: formatValue(turkeyExport?.value ?? 0),
      },
      competitors,
      trend,
    };
  });
}

/**
 * Birden fazla ülke için pazar analizi (paralel)
 */
export async function getMultipleMarketAnalysis(
  countryCodes: string[],
  hsCode: string
): Promise<MarketAnalysisData[]> {
  const results = await Promise.all(
    countryCodes.map((code) => getMarketAnalysis(code, hsCode))
  );
  return results.filter((r): r is MarketAnalysisData => r !== null);
}

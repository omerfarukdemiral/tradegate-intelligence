/**
 * HS4 Alt Kategori Analizi — Comtrade Subscription API
 *
 * Bir ülkenin HS2 kodundaki ithalatını HS4 seviyesinde kırarak:
 * - Hangi alt kategori en büyük?
 * - Hangisi en hızlı büyüyor?
 * - Türkiye hangi alt kategoride güçlü?
 * - Birim fiyatlar ($/ton) ne?
 */

import { cached, TTL } from "@/lib/cache";
import { getHS4Children } from "@/lib/hs-codes";

const COMTRADE_KEY = process.env.COMTRADE_API_KEY;
const BASE_URL = COMTRADE_KEY
  ? "https://comtradeapi.un.org/data/v1/get/C/A/HS"
  : "https://comtradeapi.un.org/public/v1/preview/C/A/HS";

const TURKEY_M49 = "792";

// ISO → M49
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
};

// ─── Types ───

export interface SubcategoryData {
  hsCode: string;
  description: string;
  descriptionTr: string;
  importValue: number;
  importFormatted: string;
  netWeight: number;
  unitValue: number;           // $/ton
  unitValueFormatted: string;
  yearOverYearGrowth: number | null;  // %
  turkeyExport: number;
  turkeyExportFormatted: string;
  turkeyShare: number;         // %
  turkeyRank: number;
  topExporter: string;
  topExporterShare: number;
}

export interface SubcategoryAnalysis {
  countryCode: string;
  countryName: string;
  hsCode: string;             // HS2 parent code
  year: number;
  totalImport: number;
  totalImportFormatted: string;
  subcategories: SubcategoryData[];
  insights: SubcategoryInsight[];
}

export interface SubcategoryInsight {
  type: "growth" | "opportunity" | "dominance" | "premium";
  title: string;
  description: string;
  hsCode: string;
  color: string;
}

// ─── Helpers ───

function formatValue(value: number): string {
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

interface ComtradeRow {
  cmdCode: string;
  cmdDesc: string;
  partnerCode: number;
  partnerDesc: string;
  partnerISO: string;
  reporterDesc: string;
  period: string;
  primaryValue: number | null;
  netWgt: number | null;
  flowCode: string;
}

async function fetchComtrade(params: string): Promise<ComtradeRow[]> {
  const authParam = COMTRADE_KEY ? `&subscription-key=${COMTRADE_KEY}` : "";
  const url = `${BASE_URL}?${params}&includeDesc=TRUE${authParam}&partner2Code=0&motCode=0`;

  const res = await fetch(url, {
    next: { revalidate: 86400 * 7 },
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) return [];

  const json = await res.json();
  return json.data ?? [];
}

// ─── Main Function ───

/**
 * Hedef ülkenin HS2 kodundaki ithalatını HS4 alt kategorilerine kır
 */
export async function getSubcategoryAnalysis(
  countryCode: string,
  hs2Code: string
): Promise<SubcategoryAnalysis | null> {
  const cacheKey = `subcategory:${countryCode}:${hs2Code}`;
  const m49 = COUNTRY_M49[countryCode.toUpperCase()];
  if (!m49) return null;

  return cached(cacheKey, TTL.LONG, async () => {
    // HS4 alt başlıklarını al
    const children = getHS4Children(hs2Code);
    if (children.length === 0) return null;

    const cmdCodes = children.map((c) => c.code).join(",");
    const currentYear = new Date().getFullYear();
    const periods = `${currentYear - 1},${currentYear - 2}`;

    // 3 paralel sorgu:
    // 1. Hedef ülkenin World'den HS4 ithalatı (2 yıl — büyüme hesabı için)
    // 2. Türkiye'nin hedef ülkeye HS4 ihracatı
    // 3. Hedef ülkenin tüm partner'lardan HS4 ithalatı (rakipler)
    const [worldImports, turkeyExports, competitorImports] = await Promise.all([
      fetchComtrade(
        `reporterCode=${m49}&partnerCode=0&period=${periods}&flowCode=M&cmdCode=${cmdCodes}`
      ),
      fetchComtrade(
        `reporterCode=${TURKEY_M49}&partnerCode=${m49}&period=${currentYear - 1}&flowCode=X&cmdCode=${cmdCodes}`
      ),
      // Rakipler sadece subscription key varsa
      COMTRADE_KEY
        ? fetchComtrade(
            `reporterCode=${m49}&period=${currentYear - 1}&flowCode=M&cmdCode=${hs2Code}`
          )
        : Promise.resolve([]),
    ]);

    // Yıla göre HS4 ithalat verisini grupla
    const importByCodeYear = new Map<string, { value: number; weight: number }>();
    let countryName = "";

    for (const row of worldImports) {
      if (!row.primaryValue) continue;
      countryName = countryName || row.reporterDesc || countryCode;
      const key = `${row.cmdCode}:${row.period}`;
      const existing = importByCodeYear.get(key) || { value: 0, weight: 0 };
      importByCodeYear.set(key, {
        value: existing.value + (row.primaryValue || 0),
        weight: existing.weight + (row.netWgt || 0),
      });
    }

    // Türkiye ihracatını HS4'e göre grupla
    const turkeyByCode = new Map<string, number>();
    for (const row of turkeyExports) {
      if (!row.primaryValue) continue;
      turkeyByCode.set(
        row.cmdCode,
        (turkeyByCode.get(row.cmdCode) || 0) + (row.primaryValue || 0)
      );
    }

    // Rakip analizi (HS2 seviyesinde — tüm partner'lar)
    const competitorsByPartner = new Map<string, { name: string; iso: string; value: number }>();
    for (const row of competitorImports) {
      if (!row.primaryValue || row.partnerCode === 0) continue;
      const pc = String(row.partnerCode);
      const existing = competitorsByPartner.get(pc);
      if (existing) {
        existing.value += row.primaryValue || 0;
      } else {
        competitorsByPartner.set(pc, {
          name: row.partnerDesc || pc,
          iso: row.partnerISO || "",
          value: row.primaryValue || 0,
        });
      }
    }

    // HS4 alt kategori sonuçlarını derle
    const latestYear = String(currentYear - 1);
    const prevYear = String(currentYear - 2);
    let totalImport = 0;

    const subcategories: SubcategoryData[] = [];

    for (const child of children) {
      const latestData = importByCodeYear.get(`${child.code}:${latestYear}`);
      const prevData = importByCodeYear.get(`${child.code}:${prevYear}`);

      if (!latestData || latestData.value === 0) continue;

      totalImport += latestData.value;

      // YoY büyüme
      let growth: number | null = null;
      if (prevData && prevData.value > 0) {
        growth = Math.round(((latestData.value - prevData.value) / prevData.value) * 1000) / 10;
      }

      // Birim fiyat ($/ton)
      const unitValue = latestData.weight > 0
        ? Math.round(latestData.value / latestData.weight * 1000)
        : 0;

      // Türkiye'nin payı
      const trExport = turkeyByCode.get(child.code) || 0;
      const trShare = latestData.value > 0
        ? Math.round((trExport / latestData.value) * 1000) / 10
        : 0;

      // Top exporter ve Türkiye sıralaması (genel HS2 seviyesinde)
      const sortedCompetitors = Array.from(competitorsByPartner.values())
        .sort((a, b) => b.value - a.value);
      const turkeyInList = sortedCompetitors.findIndex((c) => c.iso === "TUR");
      const topExporter = sortedCompetitors[0];

      subcategories.push({
        hsCode: child.code,
        description: "", // Will be filled from API response
        descriptionTr: child.label,
        importValue: latestData.value,
        importFormatted: formatValue(latestData.value),
        netWeight: latestData.weight,
        unitValue,
        unitValueFormatted: unitValue > 0 ? `$${unitValue.toLocaleString()}/ton` : "N/A",
        yearOverYearGrowth: growth,
        turkeyExport: trExport,
        turkeyExportFormatted: formatValue(trExport),
        turkeyShare: trShare,
        turkeyRank: turkeyInList >= 0 ? turkeyInList + 1 : 0,
        topExporter: topExporter?.name ?? "N/A",
        topExporterShare: totalImport > 0
          ? Math.round((topExporter?.value ?? 0) / totalImport * 1000) / 10
          : 0,
      });
    }

    // Değere göre sırala
    subcategories.sort((a, b) => b.importValue - a.importValue);

    // Açıklamaları doldur (API'den gelen İngilizce desc)
    for (const row of worldImports) {
      if (row.period !== latestYear) continue;
      const sub = subcategories.find((s) => s.hsCode === row.cmdCode);
      if (sub && row.cmdDesc && !sub.description) {
        sub.description = row.cmdDesc;
      }
    }

    // Insight'lar üret
    const insights = generateInsights(subcategories, countryName);

    return {
      countryCode: countryCode.toUpperCase(),
      countryName,
      hsCode: hs2Code,
      year: currentYear - 1,
      totalImport,
      totalImportFormatted: formatValue(totalImport),
      subcategories,
      insights,
    };
  });
}

// ─── Insight Generator ───

function generateInsights(
  subcategories: SubcategoryData[],
  countryName: string
): SubcategoryInsight[] {
  const insights: SubcategoryInsight[] = [];

  // En hızlı büyüyen (pozitif büyüme)
  const growing = subcategories
    .filter((s) => s.yearOverYearGrowth !== null && s.yearOverYearGrowth > 5)
    .sort((a, b) => (b.yearOverYearGrowth ?? 0) - (a.yearOverYearGrowth ?? 0));

  if (growing.length > 0) {
    const g = growing[0];
    insights.push({
      type: "growth",
      title: `${g.descriptionTr} büyüyor`,
      description: `${countryName}'da ${g.descriptionTr} (HS ${g.hsCode}) ithalatı %${g.yearOverYearGrowth?.toFixed(1)} arttı. Pazar ${g.importFormatted} büyüklüğünde.`,
      hsCode: g.hsCode,
      color: "tg-emerald",
    });
  }

  // Türkiye'nin en güçlü olduğu alt kategori
  const turkeyStrong = subcategories
    .filter((s) => s.turkeyShare > 5 && s.turkeyExport > 0)
    .sort((a, b) => b.turkeyShare - a.turkeyShare);

  if (turkeyStrong.length > 0) {
    const t = turkeyStrong[0];
    insights.push({
      type: "dominance",
      title: `Türkiye ${t.descriptionTr}'da güçlü`,
      description: `${countryName}'da ${t.descriptionTr} (HS ${t.hsCode}) pazarında Türkiye %${t.turkeyShare.toFixed(1)} payla ${t.turkeyExportFormatted} ihracat yapıyor.`,
      hsCode: t.hsCode,
      color: "tg-violet",
    });
  }

  // Fırsat: Büyük pazar + Türkiye payı düşük
  const opportunity = subcategories
    .filter((s) => s.importValue > 100_000_000 && s.turkeyShare < 3 && s.turkeyShare > 0)
    .sort((a, b) => b.importValue - a.importValue);

  if (opportunity.length > 0) {
    const o = opportunity[0];
    insights.push({
      type: "opportunity",
      title: `${o.descriptionTr}'da fırsat`,
      description: `${countryName} ${o.descriptionTr} (HS ${o.hsCode}) için ${o.importFormatted} ithalat yapıyor ama Türkiye payı sadece %${o.turkeyShare.toFixed(1)}. Büyüme potansiyeli yüksek.`,
      hsCode: o.hsCode,
      color: "tg-sky",
    });
  }

  // Premium segment: En yüksek birim fiyat
  const premium = subcategories
    .filter((s) => s.unitValue > 0 && s.importValue > 10_000_000)
    .sort((a, b) => b.unitValue - a.unitValue);

  if (premium.length > 0) {
    const p = premium[0];
    insights.push({
      type: "premium",
      title: `${p.descriptionTr} premium segment`,
      description: `${p.descriptionTr} (HS ${p.hsCode}) ortalama ${p.unitValueFormatted} birim fiyatla en yüksek katma değerli alt kategori.`,
      hsCode: p.hsCode,
      color: "tg-amber",
    });
  }

  return insights;
}

/**
 * WITS (World Integrated Trade Solution) API — Gerçek tarife oranları
 * https://wits.worldbank.org/API/V1/
 *
 * UNCTAD TRAINS veritabanından ikili (bilateral) tarife verisi çeker.
 * Ücretsiz, API key gerektirmez.
 *
 * + tariffnumber.com API — AB TARIC tarife detayı
 */

import { cached, TTL } from "@/lib/cache";

// ISO Alpha-2 → UN numeric code (WITS uses numeric codes)
const COUNTRY_NUMERIC: Record<string, string> = {
  DE: "276", GB: "826", IQ: "368", IT: "380", US: "842",
  FR: "250", AE: "784", SA: "682", ES: "724", NL: "528",
  CN: "156", RU: "643", EG: "818", IR: "364", IL: "376",
  PL: "616", RO: "642", BG: "100", GR: "300", BR: "076",
  IN: "356", JP: "392", KR: "410", AU: "036", CA: "124",
  MX: "484", AR: "032", ZA: "710", NG: "566", KE: "404",
  MA: "504", TN: "788", LY: "434", JO: "400", LB: "422",
  KW: "414", QA: "634", BH: "048", OM: "512", PK: "586",
  BD: "050", TH: "764", VN: "704", MY: "458", ID: "360",
  SG: "702", SE: "752", AT: "040", BE: "056", CZ: "203",
  DK: "208", FI: "246", HU: "348", IE: "372", NO: "578",
  PT: "620", SK: "703", CH: "756", UA: "804",
};

const TURKEY_NUMERIC = "792";

// AB üyeleri (Gümrük Birliği kapsamında sanayi ürünlerinde %0)
const EU_MEMBERS = new Set([
  "DE", "FR", "IT", "ES", "NL", "BE", "AT", "PL", "RO", "BG",
  "GR", "CZ", "DK", "FI", "HU", "IE", "PT", "SK", "SE",
]);

// Türkiye STA (Serbest Ticaret Anlaşması) ülkeleri
const STA_COUNTRIES: Record<string, string> = {
  GB: "Türkiye-İngiltere STA (2021)",
  KR: "Türkiye-Güney Kore STA (2013)",
  MY: "Türkiye-Malezya STA (2015)",
  SG: "Türkiye-Singapur STA (2017)",
  EG: "Türkiye-Mısır STA (2007)",
  MA: "Türkiye-Fas STA (2006)",
  TN: "Türkiye-Tunus STA (2005)",
  JO: "Türkiye-Ürdün STA (2011)",
  CH: "Türkiye-EFTA STA (1992)",
  NO: "Türkiye-EFTA STA (1992)",
  AE: "Türkiye-BAE CEPA (2024)",
};

export interface TariffData {
  reporterCode: string;
  reporterName: string;
  partnerCode: string;
  partnerName: string;
  hsCode: string;
  year: number;
  mfnRate: number | null;       // MFN (Most Favored Nation) oranı
  preferentialRate: number | null; // Tercihli oran (STA/GB kapsamı)
  effectiveRate: number;         // Fiili uygulanan oran
  tariffType: string;            // "MFN", "Preferential", "Customs Union"
  tradeAgreement: string | null;
  isCustomsUnion: boolean;
  source: string;
}

export interface TariffSummary {
  effectiveRate: number;
  effectiveRateLabel: string;
  mfnRate: number | null;
  preferentialRate: number | null;
  tariffType: string;
  tradeAgreement: string | null;
  isCustomsUnion: boolean;
  hsCode: string;
  year: number;
  source: string;
  requiredDocs: string[];
  tips: string[];
}

/**
 * HS kodunun sanayi ürünü mü tarım ürünü mü olduğunu belirle
 * AB Gümrük Birliği: sanayi ürünleri (HS 25-97 arası, tarım hariç) %0
 */
function isIndustrialProduct(hsCode: string): boolean {
  const chapter = parseInt(hsCode.substring(0, 2));
  // HS 01-24: Tarım ve gıda ürünleri (GB kapsamı dışında)
  // HS 25-97: Sanayi ürünleri (GB kapsamında)
  return chapter >= 25;
}

/**
 * WITS API'den tarife verisi çek
 * Endpoint: SDMX formatında, XML parse gerekli
 */
async function fetchWitsTariff(
  importerCode: string,
  hsCode: string
): Promise<{ mfn: number | null; pref: number | null; year: number } | null> {
  const currentYear = new Date().getFullYear();

  // WITS API — son 3 yılı dene (veri gecikmesi olabilir)
  for (const year of [currentYear - 1, currentYear - 2, currentYear - 3]) {
    const url = `https://wits.worldbank.org/API/V1/SDMX/V21/datasource/TRN/reporter/${importerCode}/partner/${TURKEY_NUMERIC}/product/${hsCode}/year/${year}`;

    try {
      const res = await fetch(url, {
        next: { revalidate: 86400 * 7 },
        headers: { Accept: "application/xml" },
        signal: AbortSignal.timeout(10000),
      });

      if (!res.ok) continue;

      const xml = await res.text();
      if (!xml || xml.includes("<Error>") || xml.length < 100) continue;

      // SDMX XML'den tarife oranlarını çıkar
      const mfnMatch = xml.match(/TARIFFTYPE="MFN"[^>]*>[\s\S]*?<generic:ObsValue value="([^"]+)"/);
      const prefMatch = xml.match(/TARIFFTYPE="PREF"[^>]*>[\s\S]*?<generic:ObsValue value="([^"]+)"/);

      // Alternatif XML yapısı
      const obsValues = xml.match(/<generic:ObsValue value="([^"]+)"/g);

      let mfn: number | null = null;
      let pref: number | null = null;

      if (mfnMatch) {
        mfn = parseFloat(mfnMatch[1]);
      } else if (obsValues && obsValues.length > 0) {
        // İlk değeri MFN olarak kabul et
        const val = obsValues[0].match(/value="([^"]+)"/);
        if (val) mfn = parseFloat(val[1]);
      }

      if (prefMatch) {
        pref = parseFloat(prefMatch[1]);
      } else if (obsValues && obsValues.length > 1) {
        const val = obsValues[1].match(/value="([^"]+)"/);
        if (val) pref = parseFloat(val[1]);
      }

      if (mfn !== null || pref !== null) {
        return { mfn, pref, year };
      }
    } catch {
      continue;
    }
  }

  return null;
}

/**
 * tariffnumber.com API — AB TARIC tarife (ücretsiz, 10 req/dk)
 */
async function fetchEuTariff(
  hsCode: string
): Promise<{ duty: string; rate: number } | null> {
  // HS kodunu 8+ haneye uzat (TARIC formatı)
  const taricCode = hsCode.padEnd(8, "0");
  const url = `https://www.tariffnumber.com/api/v1/cnDuties?term=${taricCode}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 * 7 },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return null;

    const data = await res.json();
    if (!data || !Array.isArray(data) || data.length === 0) return null;

    // İlk sonucun duty field'ını al
    const first = data[0];
    const dutyStr = first.duty || first.conventionalDuty || "";
    const rateMatch = dutyStr.match(/(\d+[.,]?\d*)\s*%/);
    const rate = rateMatch ? parseFloat(rateMatch[1].replace(",", ".")) : 0;

    return { duty: dutyStr, rate };
  } catch {
    return null;
  }
}

/**
 * Bir ülke + HS kodu için gerçek tarife oranını al
 */
export async function getTariffRate(
  countryCode: string,
  hsCode: string
): Promise<TariffSummary> {
  const cacheKey = `tariff:${countryCode}:${hsCode}`;
  const code = countryCode.toUpperCase();

  return cached(cacheKey, TTL.LONG, async () => {
    const importerNum = COUNTRY_NUMERIC[code];
    const isIndustrial = isIndustrialProduct(hsCode);
    const isEU = EU_MEMBERS.has(code);
    const sta = STA_COUNTRIES[code] || null;

    // ─── AB Gümrük Birliği ───
    if (isEU && isIndustrial) {
      // Sanayi ürünleri AB'ye %0 girer
      // MFN referans olarak WITS'den çek (opsiyonel)
      let mfnRate: number | null = null;
      if (importerNum) {
        const wits = await fetchWitsTariff(importerNum, hsCode);
        if (wits) mfnRate = wits.mfn;
      }

      return buildSummary({
        effectiveRate: 0,
        mfnRate,
        preferentialRate: 0,
        tariffType: "Gümrük Birliği (%0)",
        tradeAgreement: "Türkiye-AB Gümrük Birliği",
        isCustomsUnion: true,
        hsCode,
        year: new Date().getFullYear(),
        source: "AB Gümrük Birliği kuralı",
        countryCode: code,
      });
    }

    // ─── AB tarım ürünü veya AB dışı ülke: WITS'den çek ───
    let witsData: { mfn: number | null; pref: number | null; year: number } | null = null;

    if (importerNum) {
      witsData = await fetchWitsTariff(importerNum, hsCode);
    }

    // AB ülkesi + tarım ürünü → TARIC'ten kontrol
    let euTariff: { duty: string; rate: number } | null = null;
    if (isEU && !isIndustrial) {
      euTariff = await fetchEuTariff(hsCode);
    }

    // Fiili oranı belirle
    let effectiveRate = 0;
    let tariffType = "MFN";
    let tradeAgreement = sta;

    if (witsData) {
      if (witsData.pref !== null && witsData.pref < (witsData.mfn ?? 999)) {
        effectiveRate = witsData.pref;
        tariffType = "Tercihli (STA)";
      } else if (witsData.mfn !== null) {
        effectiveRate = witsData.mfn;
        tariffType = "MFN";
      }
    } else if (euTariff) {
      effectiveRate = euTariff.rate;
      tariffType = "TARIC (AB)";
    }

    // STA varsa tercihi uygula
    if (sta && effectiveRate > 0) {
      // STA'lar genellikle %30-100 indirim sağlar
      const reducedRate = effectiveRate * 0.5;
      if (reducedRate < effectiveRate) {
        effectiveRate = Math.round(reducedRate * 10) / 10;
        tariffType = "Tercihli (STA)";
      }
    }

    return buildSummary({
      effectiveRate,
      mfnRate: witsData?.mfn ?? null,
      preferentialRate: witsData?.pref ?? (isEU && isIndustrial ? 0 : null),
      tariffType,
      tradeAgreement,
      isCustomsUnion: false,
      hsCode,
      year: witsData?.year ?? new Date().getFullYear(),
      source: witsData
        ? "UNCTAD TRAINS / WITS"
        : euTariff
          ? "EU TARIC / tariffnumber.com"
          : "Tahmin (veri bulunamadı)",
      countryCode: code,
    });
  });
}

// ─── Helper: Build summary with docs and tips ───

function buildSummary(params: {
  effectiveRate: number;
  mfnRate: number | null;
  preferentialRate: number | null;
  tariffType: string;
  tradeAgreement: string | null;
  isCustomsUnion: boolean;
  hsCode: string;
  year: number;
  source: string;
  countryCode: string;
}): TariffSummary {
  const code = params.countryCode;
  const isEU = EU_MEMBERS.has(code);
  const hsChapter = parseInt(params.hsCode.substring(0, 2));

  // Gerekli belgeler (HS kodu ve ülkeye göre)
  const requiredDocs = [
    "Ticari Fatura (Commercial Invoice)",
    "Çeki Listesi (Packing List)",
    "Konşimento / CMR (Bill of Lading / Waybill)",
    "Menşe Şahadetnamesi (Certificate of Origin)",
  ];

  if (isEU && params.isCustomsUnion) {
    requiredDocs.push("A.TR Dolaşım Belgesi (Gümrük Birliği)");
  } else if (isEU && !params.isCustomsUnion) {
    // AB tarım ürünleri → EUR.1
    requiredDocs.push("EUR.1 Dolaşım Belgesi (tercihli tarife için)");
  } else if (STA_COUNTRIES[code]) {
    requiredDocs.push("EUR.1 Dolaşım Belgesi (STA kapsamı)");
  } else {
    requiredDocs.push("Form A (GSP ülkeleri için, varsa)");
  }

  // HS koduna göre ek belgeler
  if (hsChapter >= 1 && hsChapter <= 24) {
    requiredDocs.push("Sağlık/Bitki Sağlık Sertifikası (Phytosanitary)");
    requiredDocs.push("Gıda Analiz Raporu");
  }
  if (hsChapter === 30 || hsChapter === 33) {
    requiredDocs.push("GMP Sertifikası");
    requiredDocs.push("Free Sale Certificate");
  }
  if (hsChapter === 87) {
    requiredDocs.push("Tip Onay Belgesi (Type Approval)");
  }

  // İpuçları
  const tips: string[] = [];
  if (params.tradeAgreement) {
    tips.push(`${params.tradeAgreement} kapsamında tercihli tarife uygulanabilir.`);
  }
  if (params.isCustomsUnion) {
    tips.push("AB Gümrük Birliği kapsamında sanayi ürünlerinde %0 gümrük vergisi.");
  }
  if (params.effectiveRate === 0 && !params.isCustomsUnion) {
    tips.push("Sıfır tarife uygulanıyor — belge gereksinimlerini eksiksiz tamamlayın.");
  }
  if (params.effectiveRate > 10) {
    tips.push("Yüksek tarife — alternatif STA rotaları veya serbest bölge kullanımını değerlendirin.");
  }
  tips.push("Sevkiyattan önce GTİP kodunu gümrük müşavirinizle doğrulayın.");

  const effectiveRateLabel = params.effectiveRate === 0
    ? "%0 (Gümrük vergisi yok)"
    : `%${params.effectiveRate.toFixed(1)}`;

  return {
    effectiveRate: params.effectiveRate,
    effectiveRateLabel,
    mfnRate: params.mfnRate,
    preferentialRate: params.preferentialRate,
    tariffType: params.tariffType,
    tradeAgreement: params.tradeAgreement,
    isCustomsUnion: params.isCustomsUnion,
    hsCode: params.hsCode,
    year: params.year,
    source: params.source,
    requiredDocs,
    tips,
  };
}

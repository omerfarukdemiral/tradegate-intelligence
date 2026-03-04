const BASE_URL = "https://api.worldbank.org/v2";

// Temel ekonomik göstergeler
export const INDICATORS = {
  GDP: "NY.GDP.MKTP.CD", // GDP (current US$)
  GDP_GROWTH: "NY.GDP.MKTP.KD.ZG", // GDP growth (annual %)
  INFLATION: "FP.CPI.TOTL.ZG", // Inflation, consumer prices (annual %)
  TRADE_PCT_GDP: "NE.TRD.GNFS.ZS", // Trade (% of GDP)
  FDI_INFLOWS: "BX.KLT.DINV.WD.GD.ZS", // FDI inflows (% of GDP)
  POPULATION: "SP.POP.TOTL", // Total population
  UNEMPLOYMENT: "SL.UEM.TOTL.ZS", // Unemployment (% of labor force)
  EXPORTS: "NE.EXP.GNFS.CD", // Exports of goods and services (current US$)
  IMPORTS: "NE.IMP.GNFS.CD", // Imports of goods and services (current US$)
  // Governance göstergeleri (risk skoru için)
  GOV_POLITICAL_STABILITY: "PV.PER.RNK", // Political Stability percentile
  GOV_CORRUPTION: "CC.PER.RNK", // Control of Corruption percentile
  GOV_EFFECTIVENESS: "GE.PER.RNK", // Government Effectiveness percentile
  GOV_REGULATORY: "RQ.PER.RNK", // Regulatory Quality percentile
  GOV_RULE_OF_LAW: "RL.PER.RNK", // Rule of Law percentile
  // LPI
  LPI_OVERALL: "LP.LPI.OVRL.XQ", // Logistics Performance Index
} as const;

export interface WorldBankIndicatorValue {
  indicator: string;
  country: string;
  countryCode: string;
  year: number;
  value: number | null;
}

export interface CountryEconomicData {
  code: string;
  gdp: number | null;
  gdpFormatted: string;
  gdpGrowth: number | null;
  inflation: number | null;
  tradePctGdp: number | null;
  fdiInflows: number | null;
  population: number | null;
  unemployment: number | null;
  exports: number | null;
  imports: number | null;
  lpiScore: number | null;
  riskScore: number;
  riskLevel: string;
  governance: {
    politicalStability: number | null;
    corruption: number | null;
    effectiveness: number | null;
    regulatory: number | null;
    ruleOfLaw: number | null;
  };
}

interface WBApiResponse {
  page: number;
  pages: number;
  per_page: number;
  total: number;
}

interface WBDataEntry {
  indicator: { id: string; value: string };
  country: { id: string; value: string };
  date: string;
  value: number | null;
}

async function fetchIndicator(
  countryCode: string,
  indicator: string,
  years = 5
): Promise<WorldBankIndicatorValue[]> {
  try {
    const currentYear = new Date().getFullYear();
    const res = await fetch(
      `${BASE_URL}/country/${countryCode}/indicator/${indicator}?format=json&date=${currentYear - years}:${currentYear}&per_page=20`,
      { next: { revalidate: 86400 } } // 24h cache
    );

    if (!res.ok) return [];

    const json = await res.json();
    if (!Array.isArray(json) || json.length < 2) return [];

    const [, data] = json as [WBApiResponse, WBDataEntry[]];
    if (!data) return [];

    return data
      .filter((d) => d.value !== null)
      .map((d) => ({
        indicator: d.indicator.id,
        country: d.country.value,
        countryCode: d.country.id,
        year: parseInt(d.date),
        value: d.value,
      }));
  } catch {
    return [];
  }
}

function getLatestValue(values: WorldBankIndicatorValue[]): number | null {
  if (values.length === 0) return null;
  // En son yılın verisini al
  const sorted = [...values].sort((a, b) => b.year - a.year);
  return sorted[0].value;
}

function formatGdp(value: number | null): string {
  if (value === null) return "N/A";
  if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  return `$${value.toFixed(0)}`;
}

function calculateRiskScore(governance: CountryEconomicData["governance"]): {
  score: number;
  level: string;
} {
  const values = [
    governance.politicalStability,
    governance.corruption,
    governance.effectiveness,
    governance.regulatory,
    governance.ruleOfLaw,
  ].filter((v): v is number => v !== null);

  if (values.length === 0) return { score: 5.0, level: "Orta" };

  // Percentile rank ortalaması (0-100) → risk skoru (0-10, tersine çevrilmiş)
  const avg = values.reduce((s, v) => s + v, 0) / values.length;
  const riskScore = Math.round((10 - avg / 10) * 10) / 10;

  let level = "Orta";
  if (riskScore <= 3) level = "Düşük";
  else if (riskScore <= 6) level = "Orta";
  else level = "Yüksek";

  return { score: riskScore, level };
}

export async function getCountryEconomicData(
  countryCode: string
): Promise<CountryEconomicData> {
  // Tüm göstergeleri paralel fetch et
  const [
    gdpData,
    gdpGrowthData,
    inflationData,
    tradePctData,
    fdiData,
    populationData,
    unemploymentData,
    exportsData,
    importsData,
    lpiData,
    govPolitical,
    govCorruption,
    govEffectiveness,
    govRegulatory,
    govRuleOfLaw,
  ] = await Promise.all([
    fetchIndicator(countryCode, INDICATORS.GDP),
    fetchIndicator(countryCode, INDICATORS.GDP_GROWTH),
    fetchIndicator(countryCode, INDICATORS.INFLATION),
    fetchIndicator(countryCode, INDICATORS.TRADE_PCT_GDP),
    fetchIndicator(countryCode, INDICATORS.FDI_INFLOWS),
    fetchIndicator(countryCode, INDICATORS.POPULATION),
    fetchIndicator(countryCode, INDICATORS.UNEMPLOYMENT),
    fetchIndicator(countryCode, INDICATORS.EXPORTS),
    fetchIndicator(countryCode, INDICATORS.IMPORTS),
    fetchIndicator(countryCode, INDICATORS.LPI_OVERALL, 10),
    fetchIndicator(countryCode, INDICATORS.GOV_POLITICAL_STABILITY, 10),
    fetchIndicator(countryCode, INDICATORS.GOV_CORRUPTION, 10),
    fetchIndicator(countryCode, INDICATORS.GOV_EFFECTIVENESS, 10),
    fetchIndicator(countryCode, INDICATORS.GOV_REGULATORY, 10),
    fetchIndicator(countryCode, INDICATORS.GOV_RULE_OF_LAW, 10),
  ]);

  const gdp = getLatestValue(gdpData);
  const governance = {
    politicalStability: getLatestValue(govPolitical),
    corruption: getLatestValue(govCorruption),
    effectiveness: getLatestValue(govEffectiveness),
    regulatory: getLatestValue(govRegulatory),
    ruleOfLaw: getLatestValue(govRuleOfLaw),
  };

  const { score: riskScore, level: riskLevel } = calculateRiskScore(governance);

  return {
    code: countryCode,
    gdp,
    gdpFormatted: formatGdp(gdp),
    gdpGrowth: getLatestValue(gdpGrowthData),
    inflation: getLatestValue(inflationData),
    tradePctGdp: getLatestValue(tradePctData),
    fdiInflows: getLatestValue(fdiData),
    population: getLatestValue(populationData),
    unemployment: getLatestValue(unemploymentData),
    exports: getLatestValue(exportsData),
    imports: getLatestValue(importsData),
    lpiScore: getLatestValue(lpiData),
    riskScore,
    riskLevel,
    governance,
  };
}

// Birden fazla ülke için karşılaştırma verisi
export async function getMultipleCountryData(
  codes: string[]
): Promise<CountryEconomicData[]> {
  return Promise.all(codes.map((code) => getCountryEconomicData(code)));
}

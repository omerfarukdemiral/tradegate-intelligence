// ---------------------------------------------------------------------------
// Shipping Cost Estimates — Turkey to World
// Realistic freight rates by transport mode and region.
// All costs in USD (approximate market rates 2024-2025).
// ---------------------------------------------------------------------------

export interface FreightRate {
  mode: "Denizyolu" | "Karayolu" | "Havayolu" | "Demiryolu";
  /** 20ft container cost in USD */
  container20ft?: number;
  /** 40ft container cost in USD */
  container40ft?: number;
  /** LCL rate per CBM in USD */
  lclPerCbm?: number;
  /** Air freight per kg in USD */
  airPerKg?: number;
  /** Truck full load in USD */
  truckFtl?: number;
}

export interface RegionCosts {
  freightRates: FreightRate[];
  /** Customs clearance cost (destination) in USD */
  customsClearance: number;
  /** Port/terminal handling in USD */
  portHandling: number;
  /** Insurance rate as % of cargo value */
  insuranceRate: number;
  /** Typical customs duty % (generic, overridden by WITS data when available) */
  avgDutyPercent: number;
}

// ---------------------------------------------------------------------------
// Region-based cost estimates
// ---------------------------------------------------------------------------

const REGION_COSTS: Record<string, RegionCosts> = {
  // Western Europe (EU Customs Union — 0% duty on industrial goods)
  "EU-West": {
    freightRates: [
      { mode: "Denizyolu", container20ft: 1200, container40ft: 2000, lclPerCbm: 65 },
      { mode: "Karayolu", truckFtl: 3500 },
      { mode: "Havayolu", airPerKg: 3.5 },
      { mode: "Demiryolu", container20ft: 1800, container40ft: 2800 },
    ],
    customsClearance: 250,
    portHandling: 350,
    insuranceRate: 0.35,
    avgDutyPercent: 0,
  },
  // Eastern Europe (EU)
  "EU-East": {
    freightRates: [
      { mode: "Denizyolu", container20ft: 1000, container40ft: 1700, lclPerCbm: 55 },
      { mode: "Karayolu", truckFtl: 2800 },
      { mode: "Havayolu", airPerKg: 3.0 },
      { mode: "Demiryolu", container20ft: 1400, container40ft: 2200 },
    ],
    customsClearance: 200,
    portHandling: 280,
    insuranceRate: 0.35,
    avgDutyPercent: 0,
  },
  // UK
  UK: {
    freightRates: [
      { mode: "Denizyolu", container20ft: 1400, container40ft: 2300, lclPerCbm: 70 },
      { mode: "Karayolu", truckFtl: 4200 },
      { mode: "Havayolu", airPerKg: 3.8 },
    ],
    customsClearance: 300,
    portHandling: 400,
    insuranceRate: 0.40,
    avgDutyPercent: 4,
  },
  // Middle East
  "Middle-East": {
    freightRates: [
      { mode: "Denizyolu", container20ft: 900, container40ft: 1500, lclPerCbm: 50 },
      { mode: "Karayolu", truckFtl: 2200 },
      { mode: "Havayolu", airPerKg: 2.8 },
    ],
    customsClearance: 350,
    portHandling: 300,
    insuranceRate: 0.50,
    avgDutyPercent: 5,
  },
  // North Africa
  "North-Africa": {
    freightRates: [
      { mode: "Denizyolu", container20ft: 800, container40ft: 1300, lclPerCbm: 45 },
      { mode: "Karayolu", truckFtl: 2500 },
      { mode: "Havayolu", airPerKg: 3.0 },
    ],
    customsClearance: 400,
    portHandling: 250,
    insuranceRate: 0.55,
    avgDutyPercent: 10,
  },
  // Sub-Saharan Africa
  "Sub-Africa": {
    freightRates: [
      { mode: "Denizyolu", container20ft: 1800, container40ft: 3000, lclPerCbm: 85 },
      { mode: "Havayolu", airPerKg: 4.5 },
    ],
    customsClearance: 500,
    portHandling: 400,
    insuranceRate: 0.70,
    avgDutyPercent: 15,
  },
  // Central Asia (Turkic Republics)
  "Central-Asia": {
    freightRates: [
      { mode: "Karayolu", truckFtl: 3000 },
      { mode: "Demiryolu", container20ft: 2200, container40ft: 3500 },
      { mode: "Havayolu", airPerKg: 3.5 },
    ],
    customsClearance: 350,
    portHandling: 200,
    insuranceRate: 0.55,
    avgDutyPercent: 8,
  },
  // East Asia (China, Japan, Korea)
  "East-Asia": {
    freightRates: [
      { mode: "Denizyolu", container20ft: 2200, container40ft: 3800, lclPerCbm: 95 },
      { mode: "Havayolu", airPerKg: 5.0 },
      { mode: "Demiryolu", container20ft: 3500, container40ft: 5500 },
    ],
    customsClearance: 400,
    portHandling: 450,
    insuranceRate: 0.45,
    avgDutyPercent: 8,
  },
  // South/Southeast Asia
  "South-Asia": {
    freightRates: [
      { mode: "Denizyolu", container20ft: 1600, container40ft: 2800, lclPerCbm: 75 },
      { mode: "Havayolu", airPerKg: 4.0 },
    ],
    customsClearance: 350,
    portHandling: 350,
    insuranceRate: 0.50,
    avgDutyPercent: 10,
  },
  // Americas
  Americas: {
    freightRates: [
      { mode: "Denizyolu", container20ft: 2800, container40ft: 4500, lclPerCbm: 110 },
      { mode: "Havayolu", airPerKg: 5.5 },
    ],
    customsClearance: 500,
    portHandling: 500,
    insuranceRate: 0.45,
    avgDutyPercent: 6,
  },
  // Russia/CIS
  CIS: {
    freightRates: [
      { mode: "Karayolu", truckFtl: 3500 },
      { mode: "Denizyolu", container20ft: 1400, container40ft: 2400, lclPerCbm: 70 },
      { mode: "Demiryolu", container20ft: 2000, container40ft: 3200 },
      { mode: "Havayolu", airPerKg: 3.5 },
    ],
    customsClearance: 400,
    portHandling: 350,
    insuranceRate: 0.60,
    avgDutyPercent: 10,
  },
  // Oceania
  Oceania: {
    freightRates: [
      { mode: "Denizyolu", container20ft: 3000, container40ft: 5000, lclPerCbm: 120 },
      { mode: "Havayolu", airPerKg: 6.0 },
    ],
    customsClearance: 450,
    portHandling: 500,
    insuranceRate: 0.40,
    avgDutyPercent: 5,
  },
};

// ---------------------------------------------------------------------------
// Country → Region mapping
// ---------------------------------------------------------------------------

const COUNTRY_REGION_MAP: Record<string, string> = {
  // EU-West
  DE: "EU-West", FR: "EU-West", IT: "EU-West", ES: "EU-West", NL: "EU-West",
  BE: "EU-West", AT: "EU-West", PT: "EU-West", IE: "EU-West", LU: "EU-West",
  SE: "EU-West", DK: "EU-West", FI: "EU-West",
  // EU-East
  PL: "EU-East", CZ: "EU-East", HU: "EU-East", RO: "EU-East", BG: "EU-East",
  HR: "EU-East", SK: "EU-East", SI: "EU-East", LT: "EU-East", LV: "EU-East",
  EE: "EU-East", GR: "EU-East", CY: "EU-East", MT: "EU-East",
  // UK
  GB: "UK",
  // Middle East
  SA: "Middle-East", AE: "Middle-East", QA: "Middle-East", KW: "Middle-East",
  BH: "Middle-East", OM: "Middle-East", IQ: "Middle-East", IR: "Middle-East",
  IL: "Middle-East", JO: "Middle-East", LB: "Middle-East", SY: "Middle-East",
  YE: "Middle-East",
  // North Africa
  EG: "North-Africa", MA: "North-Africa", TN: "North-Africa", DZ: "North-Africa",
  LY: "North-Africa",
  // Sub-Saharan Africa
  NG: "Sub-Africa", ZA: "Sub-Africa", KE: "Sub-Africa", GH: "Sub-Africa",
  ET: "Sub-Africa", TZ: "Sub-Africa", SN: "Sub-Africa", CI: "Sub-Africa",
  CM: "Sub-Africa", UG: "Sub-Africa", MZ: "Sub-Africa", AO: "Sub-Africa",
  SD: "Sub-Africa",
  // Central Asia
  KZ: "Central-Asia", UZ: "Central-Asia", TM: "Central-Asia", KG: "Central-Asia",
  TJ: "Central-Asia", AZ: "Central-Asia", GE: "Central-Asia", AM: "Central-Asia",
  MN: "Central-Asia",
  // East Asia
  CN: "East-Asia", JP: "East-Asia", KR: "East-Asia", TW: "East-Asia",
  HK: "East-Asia",
  // South/Southeast Asia
  IN: "South-Asia", PK: "South-Asia", BD: "South-Asia", LK: "South-Asia",
  VN: "South-Asia", TH: "South-Asia", MY: "South-Asia", SG: "South-Asia",
  ID: "South-Asia", PH: "South-Asia", MM: "South-Asia",
  // Americas
  US: "Americas", CA: "Americas", MX: "Americas", BR: "Americas", AR: "Americas",
  CL: "Americas", CO: "Americas", PE: "Americas",
  // CIS
  RU: "CIS", UA: "CIS", BY: "CIS", MD: "CIS",
  // Balkans (non-EU)
  RS: "EU-East", BA: "EU-East", ME: "EU-East", MK: "EU-East", AL: "EU-East",
  XK: "EU-East",
  // Oceania
  AU: "Oceania", NZ: "Oceania",
};

// Turkey origin costs (constant)
export const TURKEY_ORIGIN_COSTS = {
  /** Customs brokerage fee in USD */
  customsBrokerage: 150,
  /** Port/terminal loading fee in USD */
  portLoading: 200,
  /** Bill of lading + documentation fee in USD */
  documentationFee: 80,
  /** THC (Terminal Handling Charge) in USD */
  thc: 180,
};

// ---------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------

export function getRegionForCountry(countryCode: string): string {
  return COUNTRY_REGION_MAP[countryCode] ?? "Middle-East";
}

export function getRegionCosts(countryCode: string): RegionCosts {
  const region = getRegionForCountry(countryCode);
  return REGION_COSTS[region] ?? REGION_COSTS["Middle-East"];
}

export function getFreightRate(countryCode: string, mode: FreightRate["mode"]): FreightRate | undefined {
  const costs = getRegionCosts(countryCode);
  return costs.freightRates.find((r) => r.mode === mode);
}

export function getAvailableModes(countryCode: string): FreightRate["mode"][] {
  const costs = getRegionCosts(countryCode);
  return costs.freightRates.map((r) => r.mode);
}

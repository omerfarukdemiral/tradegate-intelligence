/**
 * İhracat Maliyet Hesaplayıcı — Landed Cost Calculator
 *
 * Toplam ihracat maliyetini hesaplar:
 * Ürün bedeli + Navlun + Sigorta + Gümrük + Vergi + Diğer = Toplam Landed Cost
 */

import {
  getRegionCosts,
  getFreightRate,
  getAvailableModes,
  TURKEY_ORIGIN_COSTS,
  type FreightRate,
} from "@/lib/data/shipping-costs";
import { getIncoterm, type IncotermRule } from "@/lib/data/incoterms";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CostCalculatorInput {
  /** Country code (ISO 3166-1 alpha-2) */
  countryCode: string;
  /** Product value in USD */
  productValue: number;
  /** Shipping mode */
  shippingMode: FreightRate["mode"];
  /** Container type: "20ft", "40ft", "lcl", "air" */
  containerType: "20ft" | "40ft" | "lcl" | "air" | "ftl";
  /** Weight in kg (for air freight / LCL) */
  weightKg?: number;
  /** Volume in CBM (for LCL) */
  volumeCbm?: number;
  /** Custom duty rate override (from WITS data) */
  dutyRateOverride?: number;
  /** Incoterm code */
  incoterm?: string;
}

export interface CostBreakdown {
  // ═══ Ürün ═══
  productValue: number;

  // ═══ Çıkış (Türkiye) ═══
  originCosts: {
    customsBrokerage: number;
    portLoading: number;
    documentationFee: number;
    thc: number;
    total: number;
  };

  // ═══ Navlun ═══
  freight: {
    mode: string;
    containerType: string;
    cost: number;
  };

  // ═══ Sigorta ═══
  insurance: {
    rate: number;
    cost: number;
  };

  // ═══ Varış (Hedef Ülke) ═══
  destinationCosts: {
    customsClearance: number;
    portHandling: number;
    dutyRate: number;
    dutyCost: number;
    total: number;
  };

  // ═══ Toplam ═══
  totalLandedCost: number;
  costPerUnit?: number;
  profitMarginSuggestion: {
    minPercent: number;
    maxPercent: number;
    suggestedFobPrice: number;
    suggestedCifPrice: number;
  };

  // ═══ Incoterm bazlı satıcı maliyeti ═══
  incotermCost?: {
    code: string;
    nameTr: string;
    sellerTotal: number;
    buyerTotal: number;
  };
}

// ---------------------------------------------------------------------------
// Calculator
// ---------------------------------------------------------------------------

export function calculateExportCost(input: CostCalculatorInput): CostBreakdown {
  const {
    countryCode,
    productValue,
    shippingMode,
    containerType,
    weightKg = 1000,
    volumeCbm = 5,
    dutyRateOverride,
    incoterm,
  } = input;

  const regionCosts = getRegionCosts(countryCode);
  const freightRate = getFreightRate(countryCode, shippingMode);

  // ═══ Çıkış maliyetleri ═══
  const originCosts = {
    customsBrokerage: TURKEY_ORIGIN_COSTS.customsBrokerage,
    portLoading: TURKEY_ORIGIN_COSTS.portLoading,
    documentationFee: TURKEY_ORIGIN_COSTS.documentationFee,
    thc: TURKEY_ORIGIN_COSTS.thc,
    total:
      TURKEY_ORIGIN_COSTS.customsBrokerage +
      TURKEY_ORIGIN_COSTS.portLoading +
      TURKEY_ORIGIN_COSTS.documentationFee +
      TURKEY_ORIGIN_COSTS.thc,
  };

  // ═══ Navlun ═══
  let freightCost = 0;
  if (freightRate) {
    switch (containerType) {
      case "20ft":
        freightCost = freightRate.container20ft ?? 1500;
        break;
      case "40ft":
        freightCost = freightRate.container40ft ?? 2500;
        break;
      case "lcl":
        freightCost = (freightRate.lclPerCbm ?? 70) * volumeCbm;
        break;
      case "air":
        freightCost = (freightRate.airPerKg ?? 4) * weightKg;
        break;
      case "ftl":
        freightCost = freightRate.truckFtl ?? 3000;
        break;
    }
  }

  // ═══ Sigorta ═══
  const insuranceRate = regionCosts.insuranceRate;
  const insuranceCost = Math.round((productValue + freightCost) * (insuranceRate / 100) * 100) / 100;

  // ═══ Varış maliyetleri ═══
  const dutyRate = dutyRateOverride ?? regionCosts.avgDutyPercent;
  const dutyCost = Math.round(productValue * (dutyRate / 100) * 100) / 100;

  const destinationCosts = {
    customsClearance: regionCosts.customsClearance,
    portHandling: regionCosts.portHandling,
    dutyRate,
    dutyCost,
    total: regionCosts.customsClearance + regionCosts.portHandling + dutyCost,
  };

  // ═══ Toplam ═══
  const totalLandedCost =
    productValue +
    originCosts.total +
    freightCost +
    insuranceCost +
    destinationCosts.total;

  // ═══ Kar marjı önerisi ═══
  const suggestedFobPrice = Math.round(productValue * 1.15); // %15 min kar
  const suggestedCifPrice = Math.round((productValue + originCosts.total + freightCost + insuranceCost) * 1.12);

  // ═══ Incoterm bazlı maliyet dağılımı ═══
  let incotermCost: CostBreakdown["incotermCost"] = undefined;
  if (incoterm) {
    const rule = getIncoterm(incoterm);
    if (rule) {
      const sellerShare = (rule.sellerCostPercent / 100) * (totalLandedCost - productValue);
      incotermCost = {
        code: rule.code,
        nameTr: rule.nameTr,
        sellerTotal: Math.round(productValue + sellerShare),
        buyerTotal: Math.round(totalLandedCost - productValue - sellerShare),
      };
    }
  }

  return {
    productValue,
    originCosts,
    freight: {
      mode: shippingMode,
      containerType,
      cost: freightCost,
    },
    insurance: {
      rate: insuranceRate,
      cost: insuranceCost,
    },
    destinationCosts,
    totalLandedCost: Math.round(totalLandedCost),
    profitMarginSuggestion: {
      minPercent: 12,
      maxPercent: 25,
      suggestedFobPrice,
      suggestedCifPrice,
    },
    incotermCost,
  };
}

/** Get available container types for a given mode */
export function getContainerTypes(mode: FreightRate["mode"]): { value: string; label: string }[] {
  switch (mode) {
    case "Denizyolu":
      return [
        { value: "20ft", label: "20' Konteyner" },
        { value: "40ft", label: "40' Konteyner" },
        { value: "lcl", label: "Grupaj (LCL)" },
      ];
    case "Karayolu":
      return [
        { value: "ftl", label: "Tam TIR (FTL)" },
        { value: "lcl", label: "Parsiyel (LTL)" },
      ];
    case "Havayolu":
      return [
        { value: "air", label: "Hava Kargo" },
      ];
    case "Demiryolu":
      return [
        { value: "20ft", label: "20' Konteyner" },
        { value: "40ft", label: "40' Konteyner" },
      ];
    default:
      return [{ value: "20ft", label: "20' Konteyner" }];
  }
}

/** Format USD amount for display */
export function formatUSD(amount: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export { getAvailableModes };

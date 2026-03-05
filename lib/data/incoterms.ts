// ---------------------------------------------------------------------------
// Incoterms 2020 Data — Full reference for export cost distribution
// ---------------------------------------------------------------------------

export interface IncotermRule {
  code: string;
  name: string;
  nameTr: string;
  /** Where risk transfers from seller to buyer */
  riskTransfer: string;
  /** Typical transport mode */
  transportMode: "Tümü" | "Deniz/İç Su";
  /** Seller responsibilities */
  sellerPays: string[];
  /** Buyer responsibilities */
  buyerPays: string[];
  /** Short explanation in Turkish */
  description: string;
  /** Usage recommendation */
  recommendation: string;
  /** Complexity level for new exporters */
  complexity: "Basit" | "Orta" | "İleri";
  /** Cost distribution % (approximate seller share) */
  sellerCostPercent: number;
}

export const INCOTERMS: IncotermRule[] = [
  {
    code: "EXW",
    name: "Ex Works",
    nameTr: "Fabrikadan Teslim",
    riskTransfer: "Satıcının tesisinde",
    transportMode: "Tümü",
    sellerPays: ["Ambalaj"],
    buyerPays: ["Yükleme", "İç taşıma", "İhracat gümrük", "Navlun", "Sigorta", "İthalat gümrük", "Vergi", "Varış taşıma"],
    description: "Satıcının sorumluluğu minimumdur. Malı fabrikada hazır eder, gerisini alıcı üstlenir.",
    recommendation: "İhracatçı için en az riskli, ancak alıcı Türkiye gümrük sürecini bilmelidir. Yeni ihracatçılar için önerilmez.",
    complexity: "Basit",
    sellerCostPercent: 5,
  },
  {
    code: "FCA",
    name: "Free Carrier",
    nameTr: "Taşıyıcıya Teslim",
    riskTransfer: "Taşıyıcıya teslimde",
    transportMode: "Tümü",
    sellerPays: ["Ambalaj", "İç taşıma (terminale)", "İhracat gümrük"],
    buyerPays: ["Navlun", "Sigorta", "İthalat gümrük", "Vergi", "Varış taşıma"],
    description: "Satıcı malı belirlenen taşıyıcıya teslim eder ve ihracat gümrüğünü yapar.",
    recommendation: "En çok kullanılan Incoterm. Konteyner taşımacılığı için FOB yerine FCA tercih edilir.",
    complexity: "Orta",
    sellerCostPercent: 20,
  },
  {
    code: "FAS",
    name: "Free Alongside Ship",
    nameTr: "Gemi Doğrultusunda Teslim",
    riskTransfer: "Gemi yanında",
    transportMode: "Deniz/İç Su",
    sellerPays: ["Ambalaj", "İç taşıma", "İhracat gümrük", "Liman masrafı"],
    buyerPays: ["Yükleme", "Navlun", "Sigorta", "İthalat gümrük", "Vergi", "Varış taşıma"],
    description: "Satıcı malı limanda gemi yanına getirir. Gemiye yükleme alıcıya aittir.",
    recommendation: "Dökme yük taşımacılığında kullanılır. Konteyner taşımacılığında tercih edilmez.",
    complexity: "İleri",
    sellerCostPercent: 25,
  },
  {
    code: "FOB",
    name: "Free On Board",
    nameTr: "Gemi Bordasında Teslim",
    riskTransfer: "Gemiye yüklendiğinde",
    transportMode: "Deniz/İç Su",
    sellerPays: ["Ambalaj", "İç taşıma", "İhracat gümrük", "Liman masrafı", "Yükleme"],
    buyerPays: ["Navlun", "Sigorta", "İthalat gümrük", "Vergi", "Varış taşıma"],
    description: "Satıcı malı gemiye yükler. Gemi bordasını geçtikten sonra risk alıcıya geçer.",
    recommendation: "Deniz taşımacılığında en yaygın Incoterm. Denizyolu sevkiyatlarında standarttır.",
    complexity: "Orta",
    sellerCostPercent: 30,
  },
  {
    code: "CFR",
    name: "Cost and Freight",
    nameTr: "Mal Bedeli ve Navlun",
    riskTransfer: "Gemiye yüklendiğinde",
    transportMode: "Deniz/İç Su",
    sellerPays: ["Ambalaj", "İç taşıma", "İhracat gümrük", "Yükleme", "Navlun"],
    buyerPays: ["Sigorta", "İthalat gümrük", "Vergi", "Varış taşıma"],
    description: "Satıcı navlunu öder ama risk gemiye yüklendiğinde geçer. Sigorta alıcıya ait.",
    recommendation: "Navlun anlaşması satıcıda olsun istendiğinde kullanılır. Sigortayı unutmayın!",
    complexity: "Orta",
    sellerCostPercent: 55,
  },
  {
    code: "CIF",
    name: "Cost, Insurance and Freight",
    nameTr: "Mal Bedeli, Sigorta ve Navlun",
    riskTransfer: "Gemiye yüklendiğinde",
    transportMode: "Deniz/İç Su",
    sellerPays: ["Ambalaj", "İç taşıma", "İhracat gümrük", "Yükleme", "Navlun", "Sigorta"],
    buyerPays: ["İthalat gümrük", "Vergi", "Varış taşıma"],
    description: "Satıcı navlun + minimum sigorta öder. Risk yine gemiye yüklendiğinde geçer.",
    recommendation: "Akreditifli işlemlerde en çok talep edilen Incoterm. Yeni ihracatçılar için ideal başlangıç.",
    complexity: "Orta",
    sellerCostPercent: 60,
  },
  {
    code: "CPT",
    name: "Carriage Paid To",
    nameTr: "Taşıma Ücreti Ödenmiş",
    riskTransfer: "İlk taşıyıcıya teslimde",
    transportMode: "Tümü",
    sellerPays: ["Ambalaj", "İç taşıma", "İhracat gümrük", "Navlun (varışa kadar)"],
    buyerPays: ["Sigorta", "İthalat gümrük", "Vergi", "Varış taşıma"],
    description: "CFR'nin tüm taşıma modlarına uygun versiyonu. Satıcı navlunu öder.",
    recommendation: "Çoklu taşıma modlarında (multimodal) CFR yerine CPT kullanılır.",
    complexity: "İleri",
    sellerCostPercent: 55,
  },
  {
    code: "CIP",
    name: "Carriage and Insurance Paid To",
    nameTr: "Taşıma Ücreti ve Sigorta Ödenmiş",
    riskTransfer: "İlk taşıyıcıya teslimde",
    transportMode: "Tümü",
    sellerPays: ["Ambalaj", "İç taşıma", "İhracat gümrük", "Navlun", "Sigorta (tam teminat)"],
    buyerPays: ["İthalat gümrük", "Vergi", "Varış taşıma"],
    description: "CIF'in tüm modlara uygun versiyonu. Incoterms 2020'de tam teminat sigortası zorunlu.",
    recommendation: "Karayolu/demiryolu sevkiyatlarında CIF yerine CIP kullanın.",
    complexity: "İleri",
    sellerCostPercent: 65,
  },
  {
    code: "DAP",
    name: "Delivered at Place",
    nameTr: "Belirlenen Yerde Teslim",
    riskTransfer: "Varış noktasında (boşaltma öncesi)",
    transportMode: "Tümü",
    sellerPays: ["Ambalaj", "İç taşıma", "İhracat gümrük", "Navlun", "Sigorta", "Varış taşıma"],
    buyerPays: ["Boşaltma", "İthalat gümrük", "Vergi"],
    description: "Satıcı malı varış noktasına kadar taşır. Boşaltma ve ithalat gümrüğü alıcıya ait.",
    recommendation: "Alıcı gümrük işlemlerini kendisi yapmak istediğinde uygundur.",
    complexity: "İleri",
    sellerCostPercent: 80,
  },
  {
    code: "DPU",
    name: "Delivered at Place Unloaded",
    nameTr: "Belirlenen Yerde Boşaltılmış Teslim",
    riskTransfer: "Varış noktasında (boşaltma sonrası)",
    transportMode: "Tümü",
    sellerPays: ["Ambalaj", "İç taşıma", "İhracat gümrük", "Navlun", "Sigorta", "Varış taşıma", "Boşaltma"],
    buyerPays: ["İthalat gümrük", "Vergi"],
    description: "Satıcı malı varışta boşaltma dahil teslim eder. İthalat formaliteleri alıcıya ait.",
    recommendation: "Depo veya terminal teslimatlarında kullanılır. Boşaltma maliyetini iyi hesaplayın.",
    complexity: "İleri",
    sellerCostPercent: 85,
  },
  {
    code: "DDP",
    name: "Delivered Duty Paid",
    nameTr: "Gümrük Vergileri Ödenmiş Teslim",
    riskTransfer: "Alıcının kapısında",
    transportMode: "Tümü",
    sellerPays: ["Ambalaj", "İç taşıma", "İhracat gümrük", "Navlun", "Sigorta", "İthalat gümrük", "Vergi", "Varış taşıma"],
    buyerPays: ["Boşaltma (opsiyonel)"],
    description: "Satıcı tüm masrafları üstlenir. Alıcı için en rahat, satıcı için en riskli Incoterm.",
    recommendation: "E-ticaret ve B2C satışlarda tercih edilir. İthalat vergisini doğru hesaplayın!",
    complexity: "İleri",
    sellerCostPercent: 95,
  },
];

/** Get commonly used Incoterms (top 5 for SMEs) */
export function getCommonIncoterms(): IncotermRule[] {
  return INCOTERMS.filter((i) =>
    ["EXW", "FOB", "CIF", "DAP", "DDP"].includes(i.code)
  );
}

/** Get Incoterm by code */
export function getIncoterm(code: string): IncotermRule | undefined {
  return INCOTERMS.find((i) => i.code === code);
}

/** Get recommended Incoterm based on experience level */
export function getRecommendedIncoterm(
  exportExperience: string | null,
  transportMode: "deniz" | "kara" | "hava"
): string {
  const isNew = !exportExperience || exportExperience === "none" || exportExperience === "beginner";

  if (transportMode === "deniz") {
    return isNew ? "CIF" : "FOB";
  }
  return isNew ? "CIP" : "FCA";
}

/**
 * Kişiselleştirme Motoru
 *
 * Firma profili verilerini (companySize, exportExperience, annualRevenue)
 * kullanarak platform genelinde kişiselleştirilmiş öneriler üretir.
 */

export interface PersonalizationProfile {
  companySize: string | null;
  exportExperience: string | null;
  annualRevenue: string | null;
  sector: string | null;
  hsCode: string | null;
  targetRegions: string[];
  profileCompleted: boolean;
}

export interface PersonalizedTone {
  /** Önerilerin karmaşıklık seviyesi */
  complexity: "basic" | "standard" | "advanced";
  /** Risk iştahı — ödeme ve pazar önerileri etkiler */
  riskAppetite: "conservative" | "moderate" | "aggressive";
  /** Odak alanları — dashboard insight'ları etkiler */
  focusAreas: string[];
  /** Sevkiyat modu önerisi */
  shippingPreference: "grupaj" | "konteyner" | "esnek";
  /** Açıklayıcı metin eklensin mi */
  showExplanations: boolean;
}

/**
 * Firma profiline göre kişiselleştirilmiş ton ve strateji belirle
 */
export function getPersonalizedTone(profile: PersonalizationProfile): PersonalizedTone {
  const { companySize, exportExperience } = profile;

  // Deneyim seviyesi
  const isNewExporter = !exportExperience || exportExperience === "none" || exportExperience === "beginner";
  const isExperienced = exportExperience === "experienced";

  // Firma büyüklüğü
  const isSmall = !companySize || companySize === "micro" || companySize === "small";
  const isLarge = companySize === "large";

  // Karmaşıklık
  let complexity: PersonalizedTone["complexity"] = "standard";
  if (isNewExporter && isSmall) complexity = "basic";
  else if (isExperienced || isLarge) complexity = "advanced";

  // Risk iştahı
  let riskAppetite: PersonalizedTone["riskAppetite"] = "moderate";
  if (isNewExporter) riskAppetite = "conservative";
  else if (isExperienced && isLarge) riskAppetite = "aggressive";

  // Odak alanları
  const focusAreas: string[] = [];
  if (isNewExporter) {
    focusAreas.push("belgeler", "odeme-guvenligi", "lojistik-temeller");
  } else if (isExperienced) {
    focusAreas.push("pazar-payi", "rekabet", "maliyet-optimizasyonu");
  } else {
    focusAreas.push("pazar-analizi", "risk-yonetimi", "doviz");
  }

  // Sevkiyat tercihi
  let shippingPreference: PersonalizedTone["shippingPreference"] = "esnek";
  if (isSmall) shippingPreference = "grupaj";
  else if (isLarge) shippingPreference = "konteyner";

  return {
    complexity,
    riskAppetite,
    focusAreas,
    shippingPreference,
    showExplanations: isNewExporter,
  };
}

/**
 * Sevkiyat modu açıklaması — firma büyüklüğüne göre
 */
export function getShippingAdvice(tone: PersonalizedTone): string {
  switch (tone.shippingPreference) {
    case "grupaj":
      return "Küçük hacimli sevkiyatlar için grupaj (LCL) tercih edilebilir. Tam konteyner doldurmak için minimum sipariş miktarını değerlendirin.";
    case "konteyner":
      return "Düzenli sevkiyatlar için FCL (Full Container Load) ile hat anlaşması yaparak maliyet avantajı sağlayabilirsiniz.";
    default:
      return "Sipariş hacmine göre grupaj (LCL) veya tam konteyner (FCL) değerlendirin.";
  }
}

/**
 * Ödeme yöntemi ek açıklaması — deneyim seviyesine göre
 */
export function getPaymentAdvice(tone: PersonalizedTone, riskLevel: string): string {
  if (tone.complexity === "basic") {
    if (riskLevel === "Yüksek") {
      return "Yeni ihracatçılar için akreditif (LC) en güvenli yöntemdir. Bankanız sizi ödeme riskinden korur. İlk siparişlerde mutlaka kullanın.";
    }
    return "İlk ihracat deneyiminizde güvenli ödeme yöntemlerini tercih edin. Akreditif veya peşin ödeme ile başlayın, güven oluştukça açık hesaba geçebilirsiniz.";
  }
  if (tone.complexity === "advanced" && tone.riskAppetite === "aggressive") {
    return "Mevcut alıcılarla açık hesap çalışarak rekabet avantajı sağlayabilirsiniz. İhracat kredi sigortası ile riskinizi minimize edin.";
  }
  return "";
}

/**
 * Dashboard insight'ları için kişiselleştirilmiş başlıklar
 */
export function getPersonalizedInsightPriority(
  tone: PersonalizedTone,
  insightType: string
): number {
  // Yeni ihracatçılar için belge ve güvenlik insight'ları öncelikli
  if (tone.complexity === "basic") {
    if (insightType === "document" || insightType === "risk") return 10;
    if (insightType === "opportunity") return 5;
  }
  // Deneyimli firmalar için pazar ve rekabet insight'ları öncelikli
  if (tone.complexity === "advanced") {
    if (insightType === "competitor" || insightType === "market") return 10;
    if (insightType === "cost") return 8;
  }
  return 5;
}

/**
 * İhracat Hazırlık Skoru — Export Readiness Score
 *
 * Kullanıcının ihracata ne kadar hazır olduğunu ölçen puanlama sistemi.
 * 100 üzerinden hesaplanır.
 */

export interface ReadinessInput {
  // Profil
  profileCompleted: boolean;
  companySize: string | null;
  exportExperience: string | null;
  sector: string | null;
  hsCode: string | null;
  targetRegions: string | null;

  // Aktivite
  watchedCountryCount: number;
  reportCount: number;
  activeAlertRuleCount: number;

  // Engagement (from checklist or other features)
  hasGeneratedActionCard: boolean;
  hasDownloadedPdf: boolean;
}

export interface ReadinessCategory {
  id: string;
  label: string;
  description: string;
  score: number;
  maxScore: number;
  items: { label: string; done: boolean; points: number }[];
}

export interface ReadinessResult {
  totalScore: number;
  maxScore: number;
  percentage: number;
  level: "Başlangıç" | "Gelişen" | "Hazır" | "İleri";
  levelColor: string;
  categories: ReadinessCategory[];
  nextSteps: string[];
}

export function calculateReadiness(input: ReadinessInput): ReadinessResult {
  const categories: ReadinessCategory[] = [];

  // ═══ 1. Firma Profili (30 puan) ═══
  const profileItems = [
    { label: "Profil tamamlandı", done: input.profileCompleted, points: 8 },
    { label: "Sektör belirtildi", done: !!input.sector, points: 5 },
    { label: "Firma büyüklüğü girildi", done: !!input.companySize, points: 4 },
    { label: "İhracat deneyimi belirtildi", done: !!input.exportExperience, points: 4 },
    { label: "HS kodu tanımlandı", done: !!input.hsCode, points: 5 },
    { label: "Hedef bölgeler seçildi", done: !!input.targetRegions, points: 4 },
  ];
  const profileScore = profileItems.reduce((s, i) => s + (i.done ? i.points : 0), 0);
  categories.push({
    id: "profile",
    label: "Firma Profili",
    description: "Temel firma bilgileri ve ihracat profili",
    score: profileScore,
    maxScore: 30,
    items: profileItems,
  });

  // ═══ 2. Pazar Araştırması (30 puan) ═══
  const marketItems = [
    { label: "En az 1 ülke izleniyor", done: input.watchedCountryCount >= 1, points: 8 },
    { label: "3+ ülke izleniyor", done: input.watchedCountryCount >= 3, points: 7 },
    { label: "Rapor oluşturuldu", done: input.reportCount >= 1, points: 8 },
    { label: "3+ rapor oluşturuldu", done: input.reportCount >= 3, points: 7 },
  ];
  const marketScore = marketItems.reduce((s, i) => s + (i.done ? i.points : 0), 0);
  categories.push({
    id: "market",
    label: "Pazar Araştırması",
    description: "Hedef pazar analizi ve ülke araştırmaları",
    score: marketScore,
    maxScore: 30,
    items: marketItems,
  });

  // ═══ 3. Risk & İzleme (20 puan) ═══
  const riskItems = [
    { label: "Aksiyon kartı oluşturuldu", done: input.hasGeneratedActionCard, points: 8 },
    { label: "Uyarı kuralı tanımlı", done: input.activeAlertRuleCount >= 1, points: 7 },
    { label: "3+ uyarı kuralı aktif", done: input.activeAlertRuleCount >= 3, points: 5 },
  ];
  const riskScore = riskItems.reduce((s, i) => s + (i.done ? i.points : 0), 0);
  categories.push({
    id: "risk",
    label: "Risk & İzleme",
    description: "Risk değerlendirmesi ve otomatik izleme kuralları",
    score: riskScore,
    maxScore: 20,
    items: riskItems,
  });

  // ═══ 4. Operasyonel Hazırlık (20 puan) ═══
  const opsItems = [
    { label: "PDF rapor indirildi", done: input.hasDownloadedPdf, points: 5 },
    {
      label: "İhracat deneyimi var",
      done: input.exportExperience === "intermediate" || input.exportExperience === "experienced",
      points: 10,
    },
    { label: "Hedef bölge + sektör eşleşmesi", done: !!input.targetRegions && !!input.sector, points: 5 },
  ];
  const opsScore = opsItems.reduce((s, i) => s + (i.done ? i.points : 0), 0);
  categories.push({
    id: "operations",
    label: "Operasyonel Hazırlık",
    description: "İhracat süreçlerine hazırlık durumu",
    score: opsScore,
    maxScore: 20,
    items: opsItems,
  });

  // ═══ Toplam ═══
  const totalScore = profileScore + marketScore + riskScore + opsScore;
  const maxScore = 100;
  const percentage = Math.round((totalScore / maxScore) * 100);

  let level: ReadinessResult["level"];
  let levelColor: string;
  if (percentage >= 80) {
    level = "İleri";
    levelColor = "tg-emerald";
  } else if (percentage >= 55) {
    level = "Hazır";
    levelColor = "tg-sky";
  } else if (percentage >= 30) {
    level = "Gelişen";
    levelColor = "tg-amber";
  } else {
    level = "Başlangıç";
    levelColor = "tg-rose";
  }

  // ═══ Sonraki Adımlar ═══
  const nextSteps: string[] = [];
  if (!input.profileCompleted) {
    nextSteps.push("Firma profilinizi tamamlayın — kişiselleştirilmiş öneriler almak için gerekli.");
  }
  if (input.watchedCountryCount === 0) {
    nextSteps.push("Hedef ülke ekleyin — izleme ve analiz için en az 1 ülke gerekli.");
  }
  if (input.reportCount === 0) {
    nextSteps.push("İlk ülke raporunuzu oluşturun — pazar fırsatlarını keşfedin.");
  }
  if (!input.hsCode) {
    nextSteps.push("HS kodunuzu tanımlayın — gümrük ve tarife bilgileri için gerekli.");
  }
  if (input.activeAlertRuleCount === 0) {
    nextSteps.push("Uyarı kuralı ekleyin — döviz ve risk değişikliklerinden haberdar olun.");
  }
  if (!input.hasGeneratedActionCard && input.watchedCountryCount > 0) {
    nextSteps.push("İlk aksiyon kartınızı oluşturun — ihracat planınızı detaylandırın.");
  }

  return {
    totalScore,
    maxScore,
    percentage,
    level,
    levelColor,
    categories,
    nextSteps: nextSteps.slice(0, 3),
  };
}

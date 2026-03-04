import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

// ─── Helpers ───

/** Returns a Date offset from now by given days (negative = past) */
function daysAgo(days: number): Date {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}
function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}
function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

async function main() {
  console.log("🌱 Seeding database...\n");

  // ────────────────────────────────────────
  // 1. DEMO USER
  // ────────────────────────────────────────

  const passwordHash = await bcrypt.hash("demo1234", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@tradegate.io" },
    update: {
      plan: "operasyon",
      subscriptionStatus: "active",
      onboardingDone: true,
      trialEndsAt: null,
      // Firma profili
      sector: "tekstil",
      hsCode: "62",
      companySize: "small",
      exportExperience: "beginner",
      annualRevenue: "5-25M",
      primaryProducts: "Kadın giyim, çocuk giyim, denim",
      targetRegions: "europe,middle_east",
      profileCompleted: true,
    },
    create: {
      email: "demo@tradegate.io",
      passwordHash,
      firstName: "Ahmet",
      lastName: "Yılmaz",
      company: "Anadolu Tekstil A.Ş.",
      plan: "operasyon",
      subscriptionStatus: "active",
      onboardingDone: true,
      trialEndsAt: null,
      // Firma profili
      sector: "tekstil",
      hsCode: "62",
      companySize: "small",
      exportExperience: "beginner",
      annualRevenue: "5-25M",
      primaryProducts: "Kadın giyim, çocuk giyim, denim",
      targetRegions: "europe,middle_east",
      profileCompleted: true,
    },
  });

  console.log(`  ✓ User: ${user.email} (${user.id})`);

  // ────────────────────────────────────────
  // 2. NOTIFICATION PREFERENCES
  // ────────────────────────────────────────

  await prisma.notificationPreference.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      currencyAlerts: true,
      holidayAlerts: true,
      riskAlerts: true,
      weeklySummary: true,
    },
  });
  console.log("  ✓ Notification preferences");

  // ────────────────────────────────────────
  // 3. WATCHED COUNTRIES — Türkiye'nin Top 10 İhracat Destinasyonu
  // ────────────────────────────────────────

  const countries = [
    { code: "DE", name: "Almanya", flag: "🇩🇪", currency: "EUR" },
    { code: "US", name: "ABD", flag: "🇺🇸", currency: "USD" },
    { code: "GB", name: "Birleşik Krallık", flag: "🇬🇧", currency: "GBP" },
    { code: "IQ", name: "Irak", flag: "🇮🇶", currency: "IQD" },
    { code: "IT", name: "İtalya", flag: "🇮🇹", currency: "EUR" },
    { code: "FR", name: "Fransa", flag: "🇫🇷", currency: "EUR" },
    { code: "ES", name: "İspanya", flag: "🇪🇸", currency: "EUR" },
    { code: "NL", name: "Hollanda", flag: "🇳🇱", currency: "EUR" },
    { code: "SA", name: "Suudi Arabistan", flag: "🇸🇦", currency: "SAR" },
    { code: "AE", name: "BAE", flag: "🇦🇪", currency: "AED" },
  ];

  for (const c of countries) {
    await prisma.watchedCountry.upsert({
      where: {
        userId_countryCode: { userId: user.id, countryCode: c.code },
      },
      update: {},
      create: {
        userId: user.id,
        countryCode: c.code,
        countryName: c.name,
        flag: c.flag,
        currencyCode: c.currency,
      },
    });
  }
  console.log(`  ✓ ${countries.length} watched countries`);

  // ────────────────────────────────────────
  // 4. WATCH RULES — Farklı tip ve threshold kombinasyonları
  // ────────────────────────────────────────

  const rules = [
    {
      label: "EUR/TRY %3 değişim uyarısı",
      type: "currency" as const,
      threshold: "3",
      countries: "DE,FR,IT,ES,NL",
    },
    {
      label: "GBP/TRY %4 değişim uyarısı",
      type: "currency" as const,
      threshold: "4",
      countries: "GB",
    },
    {
      label: "USD/TRY %2.5 değişim uyarısı",
      type: "currency" as const,
      threshold: "2.5",
      countries: "US",
    },
    {
      label: "Orta Doğu risk değişimi",
      type: "risk" as const,
      threshold: "10",
      countries: "IQ,SA,AE",
    },
    {
      label: "AB ülkeleri risk takibi",
      type: "risk" as const,
      threshold: "15",
      countries: "DE,FR,IT,ES,NL",
    },
    {
      label: "Tatil uyarısı — 7 gün önceden",
      type: "holiday" as const,
      threshold: "7",
      countries: "DE,GB,US,IQ,SA,AE",
    },
    {
      label: "Tatil uyarısı — 14 gün önceden",
      type: "holiday" as const,
      threshold: "14",
      countries: "DE,IT,FR",
    },
  ];

  // Clear old rules
  await prisma.watchRule.deleteMany({ where: { userId: user.id } });
  for (const r of rules) {
    await prisma.watchRule.create({
      data: { userId: user.id, ...r },
    });
  }
  console.log(`  ✓ ${rules.length} watch rules`);

  // ────────────────────────────────────────
  // 5. ALERTS — 18 gerçekçi alert, tarih yayılımlı
  // ────────────────────────────────────────

  // Clear old alerts
  await prisma.alert.deleteMany({ where: { userId: user.id } });

  const alerts = [
    // ── Aktif Döviz Alertleri ──
    {
      type: "currency" as const,
      title: "EUR/TRY %3.2 yükseldi",
      description:
        "Son 7 günde Euro/TL kuru %3.2 arttı. Mevcut kur: 41.85. Hedge pozisyonunuzu gözden geçirin.",
      severity: "warning" as const,
      createdAt: hoursAgo(4),
    },
    {
      type: "currency" as const,
      title: "GBP/TRY %4.1 düştü",
      description:
        "Sterlin/TL kuru son 7 günde %4.1 geriledi. İngiltere'ye yönelik tahsilat planınızı kontrol edin.",
      severity: "critical" as const,
      createdAt: hoursAgo(18),
    },
    {
      type: "currency" as const,
      title: "USD/TRY %1.8 yükseldi",
      description:
        "Dolar/TL kuru haftalık %1.8 artış gösterdi. ABD siparişleri için uygun zamanlama.",
      severity: "info" as const,
      createdAt: daysAgo(1),
    },

    // ── Aktif Tatil Alertleri ──
    {
      type: "holiday" as const,
      title: "Almanya: Karfreitag (İyi Cuma)",
      description:
        "18 Nisan'da Almanya'da resmi tatil. Sevkiyat planlamanızı en az 5 gün önce tamamlayın.",
      severity: "warning" as const,
      createdAt: daysAgo(1),
    },
    {
      type: "holiday" as const,
      title: "İtalya: Pasquetta (Paskalya Pazartesi)",
      description:
        "21 Nisan'da İtalya'da resmi tatil. Gümrük işlemleri 2 gün süre alacaktır.",
      severity: "info" as const,
      createdAt: daysAgo(2),
    },
    {
      type: "holiday" as const,
      title: "Suudi Arabistan: Ramazan Bayramı",
      description:
        "30 Mart–2 Nisan arası Suudi Arabistan'da resmi tatil. Siparişleri önceden kapatın.",
      severity: "critical" as const,
      createdAt: daysAgo(3),
    },

    // ── Aktif Risk Alertleri ──
    {
      type: "risk" as const,
      title: "Irak risk skoru yükseldi",
      description:
        "Irak'ın ticaret risk skoru 5.8'den 6.4'e çıktı. Siyasi istikrar endeksi kötüleşti. LC önerisi güçlendi.",
      severity: "warning" as const,
      createdAt: daysAgo(2),
    },
    {
      type: "risk" as const,
      title: "BAE risk skoru iyileşti",
      description:
        "BAE'nin ticaret risk skoru 3.2'den 2.8'e düştü. Düzenleyici kalite endeksi iyileşti.",
      severity: "positive" as const,
      createdAt: daysAgo(4),
    },

    // ── Aktif Fırsat Alertleri ──
    {
      type: "opportunity" as const,
      title: "Fransa tekstil ithalatı %8 arttı",
      description:
        "UN Comtrade verilerine göre Fransa'nın tekstil ithalatı son çeyrekte %8 büyüdü. Yeni sipariş fırsatı.",
      severity: "positive" as const,
      createdAt: daysAgo(5),
    },
    {
      type: "opportunity" as const,
      title: "İspanya'da EUR/TRY kuru avantajlı",
      description:
        "EUR/TRY kuru 30 günlük dip seviyeye yakın. Sterlinden dönüşüm için ideal zamanlama.",
      severity: "info" as const,
      createdAt: daysAgo(6),
    },

    // ── Çözülmüş Alertler (geçmiş) ──
    {
      type: "currency" as const,
      title: "EUR/TRY %5.1 yükseldi",
      description:
        "Şubat ayında Euro/TL kuru %5.1 arttı. Hedge pozisyonu alındı.",
      severity: "critical" as const,
      resolved: true,
      resolvedAt: daysAgo(12),
      createdAt: daysAgo(18),
    },
    {
      type: "holiday" as const,
      title: "ABD: Presidents' Day",
      description:
        "17 Şubat'ta ABD'de resmi tatil. Sevkiyat planı güncellendi.",
      severity: "info" as const,
      resolved: true,
      resolvedAt: daysAgo(16),
      createdAt: daysAgo(22),
    },
    {
      type: "risk" as const,
      title: "Suudi Arabistan risk skoru iyileşti",
      description:
        "Suudi Arabistan risk skoru 4.5'ten 3.9'a düştü. Yeni pazar fırsatı değerlendirildi.",
      severity: "positive" as const,
      resolved: true,
      resolvedAt: daysAgo(10),
      createdAt: daysAgo(15),
    },
    {
      type: "currency" as const,
      title: "USD/TRY %2.8 düştü",
      description:
        "Ocak sonunda Dolar/TL kuru %2.8 geriledi. Tahsilat zamanlaması ayarlandı.",
      severity: "warning" as const,
      resolved: true,
      resolvedAt: daysAgo(28),
      createdAt: daysAgo(32),
    },
    {
      type: "holiday" as const,
      title: "Hollanda: Koningsdag (Kral Günü)",
      description:
        "Hollanda'da resmi tatil. Lojistik planlama tamamlandı.",
      severity: "info" as const,
      resolved: true,
      resolvedAt: daysAgo(8),
      createdAt: daysAgo(14),
    },
    {
      type: "risk" as const,
      title: "Irak'ta geçici gümrük kısıtlaması",
      description:
        "Irak gümrüğünde geçici kısıtlama kaldırıldı. Sevkiyatlar normale döndü.",
      severity: "critical" as const,
      resolved: true,
      resolvedAt: daysAgo(20),
      createdAt: daysAgo(25),
    },
    {
      type: "opportunity" as const,
      title: "Almanya'da otomotiv parça talebi arttı",
      description:
        "Almanya otomotiv yan sanayi ithalatı %12 büyüdü. Teklif gönderildi.",
      severity: "positive" as const,
      resolved: true,
      resolvedAt: daysAgo(7),
      createdAt: daysAgo(11),
    },
    {
      type: "currency" as const,
      title: "SAR/TRY kuru stabil",
      description:
        "Suudi Riyali/TL kuru 30 günde sadece %0.3 değişti. Düşük volatilite.",
      severity: "info" as const,
      resolved: true,
      resolvedAt: daysAgo(5),
      createdAt: daysAgo(9),
    },
  ];

  for (const a of alerts) {
    await prisma.alert.create({
      data: {
        userId: user.id,
        type: a.type,
        title: a.title,
        description: a.description,
        severity: a.severity,
        resolved: a.resolved ?? false,
        resolvedAt: a.resolvedAt ?? null,
        createdAt: a.createdAt,
      },
    });
  }
  const activeAlerts = alerts.filter((a) => !a.resolved).length;
  const resolvedAlerts = alerts.filter((a) => a.resolved).length;
  console.log(
    `  ✓ ${alerts.length} alerts (${activeAlerts} active, ${resolvedAlerts} resolved)`
  );

  // ────────────────────────────────────────
  // 6. REPORTS — Farklı tipler ve ülkeler
  // ────────────────────────────────────────

  // Clear old reports
  await prisma.report.deleteMany({ where: { userId: user.id } });

  const reports = [
    {
      title: "Almanya İhracat Analizi — Q1 2026",
      type: "country" as const,
      countryCode: "DE",
      countryName: "Almanya",
      createdAt: daysAgo(2),
    },
    {
      title: "İngiltere Pazar Değerlendirmesi",
      type: "country" as const,
      countryCode: "GB",
      countryName: "Birleşik Krallık",
      createdAt: daysAgo(5),
    },
    {
      title: "Irak Risk & Fırsat Raporu",
      type: "country" as const,
      countryCode: "IQ",
      countryName: "Irak",
      createdAt: daysAgo(8),
    },
    {
      title: "BAE Giriş Stratejisi",
      type: "country" as const,
      countryCode: "AE",
      countryName: "BAE",
      createdAt: daysAgo(12),
    },
    {
      title: "AB Pazarları Karşılaştırması (DE-FR-IT-ES)",
      type: "comparison" as const,
      countryCode: "DE",
      countryName: "Almanya",
      createdAt: daysAgo(3),
    },
    {
      title: "Orta Doğu Karşılaştırması (IQ-SA-AE)",
      type: "comparison" as const,
      countryCode: "IQ",
      countryName: "Irak",
      createdAt: daysAgo(10),
    },
    {
      title: "EUR/TRY Döviz Trend Raporu — Mart 2026",
      type: "currency" as const,
      countryCode: "DE",
      countryName: "Almanya",
      createdAt: daysAgo(1),
    },
    {
      title: "GBP/TRY Döviz Trend Raporu — Şubat 2026",
      type: "currency" as const,
      countryCode: "GB",
      countryName: "Birleşik Krallık",
      createdAt: daysAgo(15),
    },
    {
      title: "Almanya Pazar Giriş Raporu — Tekstil (HS 62)",
      type: "market_entry" as const,
      countryCode: "DE",
      countryName: "Almanya",
      createdAt: daysAgo(1),
    },
    {
      title: "İtalya Pazar Giriş Raporu — Tekstil (HS 62)",
      type: "market_entry" as const,
      countryCode: "IT",
      countryName: "İtalya",
      createdAt: daysAgo(4),
    },
  ];

  for (const r of reports) {
    await prisma.report.create({
      data: {
        userId: user.id,
        title: r.title,
        type: r.type,
        countryCode: r.countryCode,
        countryName: r.countryName,
        status: "completed",
        createdAt: r.createdAt,
      },
    });
  }
  console.log(`  ✓ ${reports.length} reports`);

  // ────────────────────────────────────────
  // 7. SUBSCRIPTION — Aktif Operasyon planı
  // ────────────────────────────────────────

  await prisma.subscription.upsert({
    where: { userId: user.id },
    update: {
      plan: "operasyon",
      billingPeriod: "monthly",
      status: "active",
      amountInKurus: 450000,
      currentPeriodStart: daysAgo(12),
      currentPeriodEnd: daysFromNow(18),
    },
    create: {
      userId: user.id,
      plan: "operasyon",
      billingPeriod: "monthly",
      status: "active",
      amountInKurus: 450000,
      currentPeriodStart: daysAgo(12),
      currentPeriodEnd: daysFromNow(18),
    },
  });
  console.log("  ✓ Subscription (Operasyon — active)");

  // ────────────────────────────────────────
  // DONE
  // ────────────────────────────────────────

  console.log("\n✅ Seed completed!");
  console.log("─────────────────────────────────────");
  console.log("Demo Login:");
  console.log("  Email:    demo@tradegate.io");
  console.log("  Password: demo1234");
  console.log("─────────────────────────────────────");
  console.log(`  Plan:     Operasyon (aktif)`);
  console.log(`  Ülkeler:  ${countries.length} ülke izleniyor`);
  console.log(`  Alertler: ${activeAlerts} aktif, ${resolvedAlerts} çözülmüş`);
  console.log(`  Raporlar: ${reports.length} rapor`);
  console.log(`  Kurallar: ${rules.length} izleme kuralı`);
  console.log("─────────────────────────────────────");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

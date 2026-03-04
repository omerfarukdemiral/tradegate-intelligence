import { PrismaClient } from "../lib/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  console.log("Seeding database...");

  // Demo user
  const passwordHash = await bcrypt.hash("demo1234", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@tradegate.io" },
    update: {},
    create: {
      email: "demo@tradegate.io",
      passwordHash,
      firstName: "Demo",
      lastName: "Kullanıcı",
      company: "TradeGate A.Ş.",
      plan: "operasyon",
      trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 gün
      onboardingDone: false,
    },
  });

  console.log(`  ✓ User: ${user.email} (${user.id})`);

  // Notification preferences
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

  // Default watched countries
  const countries = [
    { code: "DE", name: "Almanya", flag: "🇩🇪", currency: "EUR" },
    { code: "GB", name: "Birleşik Krallık", flag: "🇬🇧", currency: "GBP" },
    { code: "US", name: "ABD", flag: "🇺🇸", currency: "USD" },
    { code: "IQ", name: "Irak", flag: "🇮🇶", currency: "IQD" },
    { code: "SA", name: "Suudi Arabistan", flag: "🇸🇦", currency: "SAR" },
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

  // Default watch rules
  const rules = [
    {
      label: "EUR/TRY %3 değişim",
      type: "currency" as const,
      threshold: "3",
      countries: "DE,FR,IT,ES,NL",
    },
    {
      label: "Risk skoru değişimi",
      type: "risk" as const,
      threshold: "10",
      countries: "IQ,SA,EG",
    },
    {
      label: "Tatil uyarısı (7 gün)",
      type: "holiday" as const,
      threshold: "7",
      countries: "DE,GB,US,IQ,SA",
    },
  ];

  for (const r of rules) {
    const exists = await prisma.watchRule.findFirst({
      where: { userId: user.id, label: r.label },
    });
    if (!exists) {
      await prisma.watchRule.create({
        data: { userId: user.id, ...r },
      });
    }
  }
  console.log(`  ✓ ${rules.length} watch rules`);

  // Sample alerts
  const alerts = [
    {
      type: "currency" as const,
      title: "EUR/TRY %3.2 yükseldi",
      description: "Son 7 günde Euro/TL kuru %3.2 arttı",
      severity: "warning" as const,
    },
    {
      type: "holiday" as const,
      title: "Almanya: Tag der Deutschen Einheit",
      description: "3 Ekim'de resmi tatil — sevkiyat planlamanızı gözden geçirin",
      severity: "info" as const,
    },
    {
      type: "risk" as const,
      title: "Irak risk skoru iyileşti",
      description: "Irak'ın ticaret risk skoru 62'den 58'e düştü",
      severity: "positive" as const,
    },
  ];

  for (const a of alerts) {
    const exists = await prisma.alert.findFirst({
      where: { userId: user.id, title: a.title },
    });
    if (!exists) {
      await prisma.alert.create({
        data: { userId: user.id, ...a },
      });
    }
  }
  console.log(`  ✓ ${alerts.length} sample alerts`);

  // Sample reports
  const reports = [
    {
      title: "Almanya Ülke Analizi",
      type: "country" as const,
      countryCode: "DE",
      countryName: "Almanya",
    },
    {
      title: "DE vs GB Karşılaştırma",
      type: "comparison" as const,
      countryCode: "DE",
      countryName: "Almanya",
    },
    {
      title: "EUR/TRY Döviz Raporu",
      type: "currency" as const,
      countryCode: "DE",
      countryName: "Almanya",
    },
  ];

  for (const r of reports) {
    const exists = await prisma.report.findFirst({
      where: { userId: user.id, title: r.title },
    });
    if (!exists) {
      await prisma.report.create({
        data: { userId: user.id, ...r },
      });
    }
  }
  console.log(`  ✓ ${reports.length} sample reports`);

  console.log("\nSeed completed!");
  console.log("─────────────────────────");
  console.log("Demo Login:");
  console.log("  Email:    demo@tradegate.io");
  console.log("  Password: demo1234");
  console.log("─────────────────────────");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

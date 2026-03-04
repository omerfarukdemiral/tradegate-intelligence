import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrencyChange } from "@/lib/api/frankfurter";
import { getUpcomingHolidays } from "@/lib/api/nager-date";
import { getCountryEconomicData } from "@/lib/api/world-bank";
import { sendEmail } from "@/lib/email/resend";
import { alertEmail } from "@/lib/email/templates";

// ─── Types ───

interface NewAlert {
  type: "currency" | "holiday" | "risk" | "opportunity";
  title: string;
  description: string;
  severity: "warning" | "info" | "critical" | "positive";
}

interface UserWithRules {
  id: string;
  email: string;
  firstName: string;
  watchRules: {
    id: string;
    type: string;
    threshold: string;
    countries: string;
  }[];
  watchedCountries: {
    countryCode: string;
    countryName: string;
    currencyCode: string;
  }[];
  notificationPrefs: {
    currencyAlerts: boolean;
    holidayAlerts: boolean;
    riskAlerts: boolean;
  } | null;
}

// ─── Deduplication ───

async function isDuplicate(
  userId: string,
  type: string,
  dedupKey: string
): Promise<boolean> {
  const existing = await prisma.alert.findFirst({
    where: {
      userId,
      type: type as "currency" | "holiday" | "risk" | "opportunity",
      title: { contains: dedupKey },
      resolved: false,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
  });
  return !!existing;
}

// ─── Currency Check ───

async function checkCurrencyRules(
  user: UserWithRules
): Promise<NewAlert[]> {
  const alerts: NewAlert[] = [];
  const currencyRules = user.watchRules.filter((r) => r.type === "currency");
  if (currencyRules.length === 0) return alerts;

  // Country code → currency code mapping
  const codeToCurrency = new Map<string, string>();
  for (const wc of user.watchedCountries) {
    codeToCurrency.set(wc.countryCode, wc.currencyCode);
  }

  // Collect unique currencies from all currency rules
  const checkedCurrencies = new Set<string>();

  for (const rule of currencyRules) {
    const countryCodes = rule.countries.split(",").map((c) => c.trim());
    const threshold = parseFloat(rule.threshold);
    if (isNaN(threshold)) continue;

    for (const code of countryCodes) {
      const currency = codeToCurrency.get(code);
      if (!currency || currency === "TRY" || checkedCurrencies.has(currency))
        continue;
      checkedCurrencies.add(currency);

      try {
        const result = await getCurrencyChange(currency, "TRY", 7);
        if (!result) continue;

        const absChange = Math.abs(result.change);
        if (absChange < threshold) continue;

        const pair = `${currency}/TRY`;
        if (await isDuplicate(user.id, "currency", pair)) continue;

        const direction = result.change >= 0 ? "yükseldi" : "düştü";
        const severity = absChange > 5 ? "critical" : "warning";

        alerts.push({
          type: "currency",
          title: `${pair} %${absChange.toFixed(1)} ${direction}`,
          description: `Son 7 günde ${pair} kuru %${absChange.toFixed(1)} ${direction}. ${
            severity === "critical"
              ? "Hedge pozisyonunuzu acil gözden geçirin."
              : "Döviz stratejinizi kontrol edin."
          }`,
          severity,
        });
      } catch {
        // API hatası — bu currency atlanır
      }
    }
  }

  return alerts;
}

// ─── Holiday Check ───

async function checkHolidayRules(
  user: UserWithRules
): Promise<NewAlert[]> {
  const alerts: NewAlert[] = [];
  const holidayRules = user.watchRules.filter((r) => r.type === "holiday");
  if (holidayRules.length === 0) return alerts;

  // Country code → name mapping
  const codeToName = new Map<string, string>();
  for (const wc of user.watchedCountries) {
    codeToName.set(wc.countryCode, wc.countryName);
  }

  const checkedCountries = new Set<string>();

  for (const rule of holidayRules) {
    const countryCodes = rule.countries.split(",").map((c) => c.trim());
    const thresholdDays = parseInt(rule.threshold) || 7;

    for (const code of countryCodes) {
      if (checkedCountries.has(code)) continue;
      checkedCountries.add(code);

      try {
        const holidays = await getUpcomingHolidays(code, thresholdDays);
        if (holidays.length === 0) continue;

        const countryName = codeToName.get(code) || code;

        for (const h of holidays) {
          const dedupKey = `${code}: ${h.localName || h.name}`;
          if (await isDuplicate(user.id, "holiday", dedupKey)) continue;

          const holidayDate = new Date(h.date);
          const daysUntil = Math.ceil(
            (holidayDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
          );

          const severity: NewAlert["severity"] =
            daysUntil <= 3 ? "critical" : daysUntil <= 7 ? "warning" : "info";

          const dateStr = holidayDate.toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
          });

          alerts.push({
            type: "holiday",
            title: `${countryName}: ${h.localName || h.name}`,
            description: `${dateStr} tarihinde ${countryName}'da resmi tatil${
              daysUntil <= 3
                ? " — sevkiyat planlamanızı hemen güncelleyin!"
                : daysUntil <= 7
                  ? " — sevkiyat planlamanızı gözden geçirin."
                  : " — lojistik planlamanızda dikkate alın."
            }`,
            severity,
          });
        }
      } catch {
        // API hatası — bu ülke atlanır
      }
    }
  }

  return alerts;
}

// ─── Risk Check ───

async function checkRiskRules(
  user: UserWithRules
): Promise<NewAlert[]> {
  const alerts: NewAlert[] = [];
  const riskRules = user.watchRules.filter((r) => r.type === "risk");
  if (riskRules.length === 0) return alerts;

  const codeToName = new Map<string, string>();
  for (const wc of user.watchedCountries) {
    codeToName.set(wc.countryCode, wc.countryName);
  }

  const checkedCountries = new Set<string>();

  for (const rule of riskRules) {
    const countryCodes = rule.countries.split(",").map((c) => c.trim());

    for (const code of countryCodes) {
      if (checkedCountries.has(code)) continue;
      checkedCountries.add(code);

      try {
        const econ = await getCountryEconomicData(code);
        const countryName = codeToName.get(code) || code;
        const score = econ.riskScore;

        // High risk alert
        if (score > 6) {
          const dedupKey = `${code} risk yüksek`;
          if (await isDuplicate(user.id, "risk", dedupKey)) continue;

          alerts.push({
            type: "risk",
            title: `${countryName} risk skoru yüksek (${score.toFixed(1)})`,
            description: `${countryName}'nın ticaret risk skoru ${score.toFixed(1)}/10 seviyesinde. ${
              score > 7.5
                ? "Akreditif (LC) kullanımı şiddetle önerilir."
                : "Ödeme ve sevkiyat koşullarını gözden geçirin."
            }`,
            severity: score > 7.5 ? "critical" : "warning",
          });
        }

        // Low risk = opportunity
        if (score < 3) {
          const dedupKey = `${code} risk iyi`;
          if (await isDuplicate(user.id, "opportunity", dedupKey)) continue;

          alerts.push({
            type: "opportunity",
            title: `${countryName} risk skoru iyi (${score.toFixed(1)})`,
            description: `${countryName}'nın risk skoru ${score.toFixed(1)}/10 — düşük riskli pazar. Açık hesap (OA) veya vesaik mukabili ödeme değerlendirilebilir.`,
            severity: "positive",
          });
        }
      } catch {
        // API hatası — bu ülke atlanır
      }
    }
  }

  return alerts;
}

// ─── Notification preference check ───

function shouldNotify(
  prefs: UserWithRules["notificationPrefs"],
  alertType: string
): boolean {
  if (!prefs) return false;
  if (alertType === "currency") return prefs.currencyAlerts;
  if (alertType === "holiday") return prefs.holidayAlerts;
  if (alertType === "risk" || alertType === "opportunity")
    return prefs.riskAlerts;
  return false;
}

// ─── Main Endpoint ───

export async function POST(request: Request) {
  // Auth: cron secret
  const cronSecret = request.headers.get("x-cron-secret");
  const expectedSecret =
    process.env.API_CRON_SECRET || process.env.CRON_SECRET;
  if (cronSecret !== expectedSecret && expectedSecret) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const errors: string[] = [];
  let totalAlerts = 0;
  let totalEmails = 0;

  try {
    // Fetch all users with active rules
    const users = await prisma.user.findMany({
      where: {
        watchRules: { some: { active: true } },
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        watchRules: {
          where: { active: true },
          select: { id: true, type: true, threshold: true, countries: true },
        },
        watchedCountries: {
          select: {
            countryCode: true,
            countryName: true,
            currencyCode: true,
          },
        },
        notificationPrefs: {
          select: {
            currencyAlerts: true,
            holidayAlerts: true,
            riskAlerts: true,
          },
        },
      },
    });

    for (const user of users) {
      const newAlerts: NewAlert[] = [];

      // Check each rule type independently
      try {
        const currencyAlerts = await checkCurrencyRules(user);
        newAlerts.push(...currencyAlerts);
      } catch (e) {
        errors.push(`Currency check failed for ${user.email}: ${e}`);
      }

      try {
        const holidayAlerts = await checkHolidayRules(user);
        newAlerts.push(...holidayAlerts);
      } catch (e) {
        errors.push(`Holiday check failed for ${user.email}: ${e}`);
      }

      try {
        const riskAlerts = await checkRiskRules(user);
        newAlerts.push(...riskAlerts);
      } catch (e) {
        errors.push(`Risk check failed for ${user.email}: ${e}`);
      }

      if (newAlerts.length === 0) continue;

      // Create alerts in DB
      for (const alert of newAlerts) {
        await prisma.alert.create({
          data: {
            userId: user.id,
            type: alert.type,
            title: alert.title,
            description: alert.description,
            severity: alert.severity,
          },
        });
        totalAlerts++;
      }

      // Send email if preferences allow
      const emailAlerts = newAlerts.filter((a) =>
        shouldNotify(user.notificationPrefs, a.type)
      );

      if (emailAlerts.length > 0) {
        try {
          const { subject, html } = alertEmail(
            user.firstName,
            emailAlerts.map((a) => ({
              title: a.title,
              description: a.description,
              severity: a.severity,
            }))
          );
          await sendEmail({ to: user.email, subject, html });
          totalEmails++;
        } catch (e) {
          errors.push(`Email failed for ${user.email}: ${e}`);
        }
      }
    }

    return NextResponse.json({
      processed: users.length,
      alertsCreated: totalAlerts,
      emailsSent: totalEmails,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (e) {
    return NextResponse.json(
      { error: "Alert kontrolü başarısız", detail: String(e) },
      { status: 500 }
    );
  }
}

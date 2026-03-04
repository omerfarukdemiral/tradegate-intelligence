import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { getCurrencyChange } from "@/lib/api/frankfurter";
import { getUpcomingHolidays } from "@/lib/api/nager-date";
import { getCountryEconomicData } from "@/lib/api/world-bank";

interface Insight {
  type: "currency" | "holiday" | "risk" | "opportunity";
  severity: "critical" | "warning" | "info" | "positive";
  title: string;
  value: string;
  description: string;
}

export async function GET() {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const watchedCountries = await prisma.watchedCountry.findMany({
    where: { userId: auth.userId },
    select: {
      countryCode: true,
      countryName: true,
      currencyCode: true,
    },
  });

  if (watchedCountries.length === 0) {
    return NextResponse.json({ insights: [] });
  }

  const insights: Insight[] = [];

  // 1. Döviz insight — en büyük 7 günlük hareket
  try {
    const currencies = [
      ...new Set(
        watchedCountries
          .map((wc) => wc.currencyCode)
          .filter((c): c is string => !!c && c !== "TRY")
      ),
    ];

    let maxAbs = 0;
    let topCurrency: { code: string; change: number } | null = null;

    const results = await Promise.all(
      currencies.slice(0, 8).map(async (cur) => {
        const result = await getCurrencyChange(cur, "TRY", 7);
        return result ? { code: cur, change: result.change } : null;
      })
    );

    for (const r of results) {
      if (r && Math.abs(r.change) > maxAbs) {
        maxAbs = Math.abs(r.change);
        topCurrency = r;
      }
    }

    if (topCurrency) {
      const sign = topCurrency.change > 0 ? "+" : "";
      const severity: Insight["severity"] =
        maxAbs > 5 ? "critical" : maxAbs > 2 ? "warning" : "info";
      const direction = topCurrency.change > 0 ? "yükseldi" : "düştü";

      insights.push({
        type: "currency",
        severity,
        title: "Döviz Hareketi (7 gün)",
        value: `${topCurrency.code}/TRY ${sign}${topCurrency.change.toFixed(1)}%`,
        description: `${topCurrency.code}/TRY paritesi son 7 günde %${maxAbs.toFixed(1)} ${direction}`,
      });
    }
  } catch {
    // Döviz verisi alınamazsa atla
  }

  // 2. Tatil insight — en yakın tatil
  try {
    const codes = watchedCountries.slice(0, 5).map((wc) => wc.countryCode);
    const nameMap = Object.fromEntries(
      watchedCountries.map((wc) => [wc.countryCode, wc.countryName])
    );

    const holidayResults = await Promise.all(
      codes.map(async (code) => {
        const holidays = await getUpcomingHolidays(code, 30);
        return holidays.length > 0 ? { code, holiday: holidays[0] } : null;
      })
    );

    let nearest: { code: string; holiday: { date: string; localName: string; name: string }; daysUntil: number } | null = null;

    for (const r of holidayResults) {
      if (!r) continue;
      const daysUntil = Math.ceil(
        (new Date(r.holiday.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
      if (!nearest || daysUntil < nearest.daysUntil) {
        nearest = { ...r, daysUntil };
      }
    }

    if (nearest) {
      const severity: Insight["severity"] =
        nearest.daysUntil <= 3 ? "critical" : nearest.daysUntil <= 7 ? "warning" : "info";
      const country = nameMap[nearest.code] || nearest.code;
      const dateStr = new Date(nearest.holiday.date).toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "long",
      });

      insights.push({
        type: "holiday",
        severity,
        title: "Yaklaşan Resmi Tatil",
        value: `${country}: ${nearest.holiday.localName || nearest.holiday.name}`,
        description: `${dateStr} — ${nearest.daysUntil} gün sonra. Lojistik aksamalara dikkat.`,
      });
    }
  } catch {
    // Tatil verisi alınamazsa atla
  }

  // 3. Risk insight — en yüksek riskli ülke
  // 4. Fırsat insight — en düşük riskli ülke
  try {
    const codes = watchedCountries.slice(0, 5).map((wc) => wc.countryCode);
    const nameMap = Object.fromEntries(
      watchedCountries.map((wc) => [wc.countryCode, wc.countryName])
    );

    const ecoResults = await Promise.all(
      codes.map(async (code) => {
        try {
          return await getCountryEconomicData(code);
        } catch {
          return null;
        }
      })
    );

    let highestRisk: { code: string; riskScore: number; lpiScore: number | null } | null = null;
    let lowestRisk: { code: string; riskScore: number; lpiScore: number | null } | null = null;

    for (const eco of ecoResults) {
      if (!eco) continue;
      if (!highestRisk || eco.riskScore > highestRisk.riskScore) {
        highestRisk = { code: eco.code, riskScore: eco.riskScore, lpiScore: eco.lpiScore };
      }
      if (!lowestRisk || eco.riskScore < lowestRisk.riskScore) {
        lowestRisk = { code: eco.code, riskScore: eco.riskScore, lpiScore: eco.lpiScore };
      }
    }

    if (highestRisk && highestRisk.riskScore > 5) {
      const country = nameMap[highestRisk.code] || highestRisk.code;
      const severity: Insight["severity"] = highestRisk.riskScore > 7.5 ? "critical" : "warning";

      insights.push({
        type: "risk",
        severity,
        title: "Yüksek Riskli Pazar",
        value: `${country} — Risk: ${highestRisk.riskScore.toFixed(1)}/10`,
        description: `Bu pazarda ticaret yaparken dikkatli olunmalı. Detaylar için ülke sayfasını inceleyin.`,
      });
    }

    if (lowestRisk && lowestRisk.riskScore < 4 && lowestRisk.code !== highestRisk?.code) {
      const country = nameMap[lowestRisk.code] || lowestRisk.code;
      const lpiText = lowestRisk.lpiScore ? `, LPI: ${lowestRisk.lpiScore.toFixed(1)}` : "";

      insights.push({
        type: "opportunity",
        severity: "positive",
        title: "Fırsat Pazarı",
        value: `${country} — Risk: ${lowestRisk.riskScore.toFixed(1)}${lpiText}`,
        description: `Düşük risk skoru ve güçlü altyapı ile ticaret potansiyeli yüksek.`,
      });
    }
  } catch {
    // Ekonomik veri alınamazsa atla
  }

  return NextResponse.json({ insights });
}

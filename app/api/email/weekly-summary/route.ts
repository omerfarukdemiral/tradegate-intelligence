import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/resend";
import { weeklySummaryEmail } from "@/lib/email/templates";
import { getCurrencyChange } from "@/lib/api/frankfurter";

/**
 * Haftalık portföy özet emaili
 * Cron job veya manuel tetiklenebilir
 * Auth: API_CRON_SECRET header ile korunur
 */
export async function POST(request: Request) {
  // Cron secret veya admin auth kontrol
  const cronSecret = request.headers.get("x-cron-secret");
  if (cronSecret !== process.env.API_CRON_SECRET && process.env.API_CRON_SECRET) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  try {
    // Haftalık özet tercihi açık olan kullanıcıları bul
    const users = await prisma.user.findMany({
      where: {
        notificationPrefs: {
          weeklySummary: true,
        },
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        watchedCountries: {
          select: { currencyCode: true },
        },
        _count: {
          select: {
            watchedCountries: true,
            alerts: { where: { resolved: false } },
            reports: {
              where: {
                createdAt: {
                  gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                },
              },
            },
          },
        },
      },
    });

    const results = [];

    for (const user of users) {
      // En büyük döviz hareketi bul
      let topCurrencyChange: { pair: string; change: string } | null = null;
      try {
        const currencies = [
          ...new Set(
            user.watchedCountries
              .map((wc) => wc.currencyCode)
              .filter((c): c is string => !!c && c !== "TRY")
          ),
        ];
        let maxAbs = 0;
        for (const cur of currencies) {
          const result = await getCurrencyChange(cur, "TRY", 7);
          if (result && Math.abs(result.change) > maxAbs) {
            maxAbs = Math.abs(result.change);
            const sign = result.change > 0 ? "+" : "";
            topCurrencyChange = {
              pair: `${cur}/TRY`,
              change: `${sign}${result.change.toFixed(1)}%`,
            };
          }
        }
      } catch {
        // Döviz verisi alınamazsa null bırak
      }

      const { subject, html } = weeklySummaryEmail(user.firstName, {
        watchedCountries: user._count.watchedCountries,
        activeAlerts: user._count.alerts,
        reportsGenerated: user._count.reports,
        topCurrencyChange,
      });

      const result = await sendEmail({ to: user.email, subject, html });
      results.push({ email: user.email, sent: result.success });
    }

    return NextResponse.json({
      total: users.length,
      sent: results.filter((r) => r.sent).length,
      results,
    });
  } catch {
    return NextResponse.json(
      { error: "Haftalık özet gönderilemedi" },
      { status: 500 }
    );
  }
}

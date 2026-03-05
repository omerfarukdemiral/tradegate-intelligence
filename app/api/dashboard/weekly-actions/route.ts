import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { getCurrencyChange } from "@/lib/api/frankfurter";
import { getUpcomingHolidays } from "@/lib/api/nager-date";

interface WeeklyAction {
  id: string;
  priority: "high" | "medium" | "low";
  category: "currency" | "holiday" | "risk" | "trade" | "opportunity" | "setup";
  title: string;
  description: string;
  actionLabel: string;
  actionUrl: string;
}

export async function GET() {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const [user, watchedCountries, unresolvedAlerts, activeRules] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: auth.userId },
        select: {
          sector: true,
          hsCode: true,
          profileCompleted: true,
          firstName: true,
        },
      }),
      prisma.watchedCountry.findMany({
        where: { userId: auth.userId },
        select: {
          countryCode: true,
          countryName: true,
          currencyCode: true,
        },
      }),
      prisma.alert.count({
        where: { userId: auth.userId, resolved: false },
      }),
      prisma.watchRule.count({
        where: { userId: auth.userId, active: true },
      }),
    ]);

  const actions: WeeklyAction[] = [];

  // 1. Profile completion nudge
  if (!user?.profileCompleted) {
    actions.push({
      id: "complete-profile",
      priority: "high",
      category: "setup",
      title: "Firma profilinizi tamamlayın",
      description:
        "Sektör ve HS kodu bilginizi ekleyerek kişiselleştirilmiş pazar analizlerine erişin.",
      actionLabel: "Profili Tamamla",
      actionUrl: "/ayarlar",
    });
  }

  // 2. No watched countries
  if (watchedCountries.length === 0) {
    actions.push({
      id: "add-country",
      priority: "high",
      category: "setup",
      title: "İlk hedef pazarınızı ekleyin",
      description:
        "İhracat yapacağınız veya araştırdığınız ülkeleri izleme listenize ekleyin.",
      actionLabel: "Ülke Ekle",
      actionUrl: "/dashboard",
    });
  }

  // 3. No watch rules
  if (activeRules === 0 && watchedCountries.length > 0) {
    actions.push({
      id: "add-rules",
      priority: "medium",
      category: "setup",
      title: "İzleme kuralı oluşturun",
      description:
        "Döviz, risk veya tatil değişikliklerinden otomatik haberdar olun.",
      actionLabel: "Kural Ekle",
      actionUrl: "/izleme",
    });
  }

  // 4. Unresolved alerts
  if (unresolvedAlerts > 0) {
    actions.push({
      id: "resolve-alerts",
      priority: unresolvedAlerts > 3 ? "high" : "medium",
      category: "risk",
      title: `${unresolvedAlerts} çözümlenmemiş uyarınız var`,
      description:
        "Aktif uyarılarınızı inceleyin ve gerekli aksiyonları alın.",
      actionLabel: "Uyarıları İncele",
      actionUrl: "/izleme",
    });
  }

  // 5. Currency movements
  if (watchedCountries.length > 0) {
    try {
      const currencies = [
        ...new Set(
          watchedCountries
            .map((wc) => wc.currencyCode)
            .filter((c): c is string => !!c && c !== "TRY")
        ),
      ];

      const results = await Promise.all(
        currencies.slice(0, 5).map(async (cur) => {
          const result = await getCurrencyChange(cur, "TRY", 7);
          return result ? { code: cur, change: result.change } : null;
        })
      );

      const bigMoves = results.filter(
        (r) => r && Math.abs(r.change) > 2
      );

      if (bigMoves.length > 0) {
        const biggest = bigMoves.sort(
          (a, b) => Math.abs(b!.change) - Math.abs(a!.change)
        )[0]!;
        const dir = biggest.change > 0 ? "yükseldi" : "düştü";

        actions.push({
          id: "currency-review",
          priority: Math.abs(biggest.change) > 5 ? "high" : "medium",
          category: "currency",
          title: `${biggest.code}/TRY %${Math.abs(biggest.change).toFixed(1)} ${dir}`,
          description:
            "Fiyatlandırma ve ödeme koşullarınızı gözden geçirin. Döviz stratejinizi güncelleyin.",
          actionLabel: "Döviz Analizi",
          actionUrl: "/dashboard",
        });
      }
    } catch {
      // ignore
    }
  }

  // 6. Upcoming holidays
  if (watchedCountries.length > 0) {
    try {
      const holidayChecks = await Promise.all(
        watchedCountries.slice(0, 5).map(async (wc) => {
          const holidays = await getUpcomingHolidays(wc.countryCode, 14);
          return holidays.length > 0
            ? { country: wc.countryName, code: wc.countryCode, holiday: holidays[0] }
            : null;
        })
      );

      const upcomingHolidays = holidayChecks.filter(Boolean);
      if (upcomingHolidays.length > 0) {
        const nearest = upcomingHolidays[0]!;
        const daysUntil = Math.ceil(
          (new Date(nearest.holiday.date).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        );

        actions.push({
          id: "holiday-prep",
          priority: daysUntil <= 3 ? "high" : "medium",
          category: "holiday",
          title: `${nearest.country}'da ${daysUntil} gün sonra tatil`,
          description: `${nearest.holiday.localName || nearest.holiday.name} — sevkiyat ve lojistik planlamanızı güncelleyin.`,
          actionLabel: "Detayları Gör",
          actionUrl: `/ulke/${nearest.code}`,
        });
      }
    } catch {
      // ignore
    }
  }

  // 7. Market opportunity — suggest reviewing action card for top country
  if (
    user?.profileCompleted &&
    watchedCountries.length > 0
  ) {
    const topCountry = watchedCountries[0];
    actions.push({
      id: "review-action",
      priority: "low",
      category: "opportunity",
      title: `${topCountry.countryName} aksiyon kartını inceleyin`,
      description:
        "Gümrük, lojistik ve maliyet tahminlerini güncel verilerle gözden geçirin.",
      actionLabel: "Aksiyon Kartı",
      actionUrl: `/aksiyon/${topCountry.countryCode}`,
    });
  }

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  actions.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return NextResponse.json({
    actions: actions.slice(0, 5),
    greeting: user?.firstName
      ? `Merhaba ${user.firstName}`
      : "Merhaba",
  });
}

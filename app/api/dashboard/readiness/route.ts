import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { calculateReadiness } from "@/lib/export-readiness";

export async function GET() {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: auth.userId },
    select: {
      profileCompleted: true,
      companySize: true,
      exportExperience: true,
      sector: true,
      hsCode: true,
      targetRegions: true,
      _count: {
        select: {
          watchedCountries: true,
          reports: true,
        },
      },
      watchRules: {
        where: { active: true },
        select: { id: true },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Kullanıcı bulunamadı" }, { status: 404 });
  }

  const result = calculateReadiness({
    profileCompleted: user.profileCompleted,
    companySize: user.companySize,
    exportExperience: user.exportExperience,
    sector: user.sector,
    hsCode: user.hsCode,
    targetRegions: user.targetRegions,
    watchedCountryCount: user._count.watchedCountries,
    reportCount: user._count.reports,
    activeAlertRuleCount: user.watchRules.length,
    // These are approximate — in production could track via analytics
    hasGeneratedActionCard: user._count.reports > 0,
    hasDownloadedPdf: user._count.reports > 0,
  });

  return NextResponse.json(result);
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/api-auth";
import { getPlanLimits, isWithinLimit } from "@/lib/plan-limits";
import { checkSubscriptionAccess } from "@/lib/subscription-guard";

export async function GET() {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const reports = await prisma.report.findMany({
    where: { userId: auth.userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ reports });
}

export async function POST(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const guard = await checkSubscriptionAccess(auth.userId);
  if (guard) return guard;

  const limits = getPlanLimits(auth.plan);
  const currentCount = await prisma.report.count({
    where: { userId: auth.userId },
  });

  if (!isWithinLimit(currentCount, limits.reports)) {
    return NextResponse.json(
      {
        error: `Planınızda en fazla ${limits.reports} rapor oluşturabilirsiniz. Limitinizi artırmak için planınızı yükseltin.`,
        code: "PLAN_LIMIT",
      },
      { status: 403 }
    );
  }

  const { title, type, countryCode, countryName } = await request.json();

  const report = await prisma.report.create({
    data: { userId: auth.userId, title, type, countryCode, countryName },
  });

  return NextResponse.json({ report });
}

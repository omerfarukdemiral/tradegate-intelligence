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

  const rows = await prisma.watchedCountry.findMany({
    where: { userId: auth.userId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({
    countries: rows.map((r) => ({
      code: r.countryCode,
      name: r.countryName,
      flag: r.flag,
      currencyCode: r.currencyCode,
    })),
  });
}

export async function POST(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const guard = await checkSubscriptionAccess(auth.userId);
  if (guard) return guard;

  const limits = getPlanLimits(auth.plan);
  const currentCount = await prisma.watchedCountry.count({
    where: { userId: auth.userId },
  });

  if (!isWithinLimit(currentCount, limits.watchedCountries)) {
    return NextResponse.json(
      {
        error: `Planınızda en fazla ${limits.watchedCountries} ülke takip edebilirsiniz. Limitinizi artırmak için planınızı yükseltin.`,
        code: "PLAN_LIMIT",
      },
      { status: 403 }
    );
  }

  const { code, name, flag, currencyCode } = await request.json();

  await prisma.watchedCountry.upsert({
    where: { userId_countryCode: { userId: auth.userId, countryCode: code } },
    update: {},
    create: {
      userId: auth.userId,
      countryCode: code,
      countryName: name,
      flag,
      currencyCode,
    },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json({ error: "Missing code" }, { status: 400 });
  }

  await prisma.watchedCountry.deleteMany({
    where: { userId: auth.userId, countryCode: code },
  });

  return NextResponse.json({ ok: true });
}

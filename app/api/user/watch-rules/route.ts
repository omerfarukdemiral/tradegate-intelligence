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

  const rules = await prisma.watchRule.findMany({
    where: { userId: auth.userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ rules });
}

export async function POST(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const guard = await checkSubscriptionAccess(auth.userId);
  if (guard) return guard;

  const limits = getPlanLimits(auth.plan);
  const currentCount = await prisma.watchRule.count({
    where: { userId: auth.userId },
  });

  if (!isWithinLimit(currentCount, limits.watchRules)) {
    return NextResponse.json(
      {
        error: `Planınızda en fazla ${limits.watchRules} izleme kuralı oluşturabilirsiniz. Limitinizi artırmak için planınızı yükseltin.`,
        code: "PLAN_LIMIT",
      },
      { status: 403 }
    );
  }

  const { label, type, threshold, countries } = await request.json();

  const rule = await prisma.watchRule.create({
    data: { userId: auth.userId, label, type, threshold, countries },
  });

  return NextResponse.json({ rule });
}

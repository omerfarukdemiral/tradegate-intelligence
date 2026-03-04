/**
 * Abonelik erişim kontrolü.
 * Trial dolmuş ve aktif abonelik yoksa 403 döner.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isTrialExpired } from "@/lib/subscription";

export async function checkSubscriptionAccess(
  userId: string
): Promise<NextResponse | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      subscriptionStatus: true,
      trialEndsAt: true,
    },
  });

  if (!user) {
    return NextResponse.json(
      { error: "Kullanıcı bulunamadı" },
      { status: 404 }
    );
  }

  // Aktif abonelik — her zaman geçerli
  if (user.subscriptionStatus === "active") {
    return null;
  }

  // Geçerli trial — geçerli
  if (!isTrialExpired(user.trialEndsAt)) {
    return null;
  }

  // Trial dolmuş, aktif abonelik yok — kısıtlı
  return NextResponse.json(
    {
      error:
        "Deneme süreniz doldu. Devam etmek için bir plana abone olun.",
      code: "TRIAL_EXPIRED",
    },
    { status: 403 }
  );
}

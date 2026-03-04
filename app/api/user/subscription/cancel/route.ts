import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/api-auth";
import { cancelSubscription } from "@/lib/subscription";

/**
 * POST /api/user/subscription/cancel
 *
 * Aboneliği dönem sonunda iptal eder.
 * Plan hemen değişmez — currentPeriodEnd'e kadar aktif kalır.
 */
export async function POST() {
  try {
    const auth = await getAuthUser();
    if (!auth) {
      return NextResponse.json({ error: "Oturum gerekli" }, { status: 401 });
    }

    const result = await cancelSubscription(auth.userId);
    if (!result) {
      return NextResponse.json(
        { error: "Aktif abonelik bulunamadı" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: `Aboneliğiniz ${new Date(result.periodEnd).toLocaleDateString("tr-TR")} tarihinde sona erecek`,
      periodEnd: result.periodEnd,
    });
  } catch {
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}

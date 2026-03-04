import { NextResponse } from "next/server";
import { getAuthUser } from "@/lib/api-auth";
import { getSubscriptionDetails } from "@/lib/subscription";

/**
 * GET /api/user/subscription
 *
 * Mevcut abonelik detaylarını döner.
 */
export async function GET() {
  try {
    const auth = await getAuthUser();
    if (!auth) {
      return NextResponse.json({ error: "Oturum gerekli" }, { status: 401 });
    }

    const details = await getSubscriptionDetails(auth.userId);
    if (!details) {
      return NextResponse.json(
        { error: "Kullanıcı bulunamadı" },
        { status: 404 }
      );
    }

    return NextResponse.json({ subscription: details });
  } catch {
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}

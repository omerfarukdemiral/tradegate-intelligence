import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/api-auth";

/**
 * GET /api/payment/status/[oid]
 *
 * Ödeme durumunu merchantOid ile sorgular.
 * Frontend polling için kullanılır.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ oid: string }> }
) {
  try {
    const auth = await getAuthUser();
    if (!auth) {
      return NextResponse.json({ error: "Oturum gerekli" }, { status: 401 });
    }

    const { oid } = await params;

    const payment = await prisma.payment.findUnique({
      where: { merchantOid: oid },
      select: {
        status: true,
        plan: true,
        billingPeriod: true,
        amountInKurus: true,
        paidAt: true,
        userId: true,
      },
    });

    if (!payment || payment.userId !== auth.userId) {
      return NextResponse.json(
        { error: "Ödeme bulunamadı" },
        { status: 404 }
      );
    }

    return NextResponse.json({ payment });
  } catch {
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}

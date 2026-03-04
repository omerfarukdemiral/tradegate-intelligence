import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyCallback } from "@/lib/paytr/client";
import { activateSubscription } from "@/lib/subscription";
import type { PayTRCallbackParams } from "@/lib/paytr/types";
import type { Plan, BillingPeriod } from "@/lib/generated/prisma/client";

/**
 * POST /api/payment/callback
 *
 * PayTR async callback handler.
 * PayTR ödeme sonrası bu endpoint'e form-urlencoded POST gönderir.
 * Her zaman plain text "OK" döner (PayTR requirement).
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const params: PayTRCallbackParams = {
      merchant_oid: formData.get("merchant_oid") as string,
      status: formData.get("status") as "success" | "failed",
      total_amount: formData.get("total_amount") as string,
      hash: formData.get("hash") as string,
      test_mode: (formData.get("test_mode") as string) ?? undefined,
    };

    // Hash doğrula
    const isValid = verifyCallback(params);
    if (isValid === null) {
      console.error("[PayTR Callback] PayTR yapılandırılmamış");
      return new NextResponse("OK", { status: 200 });
    }
    if (!isValid) {
      console.error(
        "[PayTR Callback] Hash doğrulaması başarısız:",
        params.merchant_oid
      );
      return new NextResponse("OK", { status: 200 });
    }

    // Payment kaydını bul
    const payment = await prisma.payment.findUnique({
      where: { merchantOid: params.merchant_oid },
    });

    if (!payment) {
      console.error(
        "[PayTR Callback] Ödeme bulunamadı:",
        params.merchant_oid
      );
      return new NextResponse("OK", { status: 200 });
    }

    // İdempotent — aynı callback'i tekrar işleme
    if (payment.status !== "pending") {
      return new NextResponse("OK", { status: 200 });
    }

    // Raw callback verisini kaydet (audit trail)
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        callbackRaw: JSON.stringify(
          Object.fromEntries(formData.entries())
        ),
      },
    });

    if (params.status === "success") {
      // Ödeme başarılı
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "success", paidAt: new Date() },
      });

      // Aboneliği aktifle
      await activateSubscription({
        userId: payment.userId,
        plan: payment.plan as Plan,
        billingPeriod: payment.billingPeriod as BillingPeriod,
        amountInKurus: payment.amountInKurus,
        paymentId: payment.id,
      });

      console.log(
        "[PayTR Callback] Ödeme başarılı:",
        params.merchant_oid
      );
    } else {
      // Ödeme başarısız
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "failed", failedAt: new Date() },
      });

      console.log(
        "[PayTR Callback] Ödeme başarısız:",
        params.merchant_oid
      );
    }

    // PayTR'ye "OK" dönülmeli — aksi halde callback tekrarlanır
    return new NextResponse("OK", { status: 200 });
  } catch (err) {
    console.error("[PayTR Callback] Beklenmeyen hata:", err);
    return new NextResponse("OK", { status: 200 });
  }
}

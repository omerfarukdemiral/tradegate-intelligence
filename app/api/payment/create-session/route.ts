import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/api-auth";
import {
  createIframeToken,
  encodeBasket,
  generateMerchantOid,
} from "@/lib/paytr/client";
import { getPriceInKurus } from "@/lib/subscription";
import type { Plan, BillingPeriod } from "@/lib/generated/prisma/client";

const VALID_PLANS: Plan[] = ["kesif", "operasyon", "kurumsal"];
const VALID_PERIODS: BillingPeriod[] = ["monthly", "annual"];

const PLAN_LABELS: Record<Plan, string> = {
  kesif: "Keşif",
  operasyon: "Operasyon",
  kurumsal: "Kurumsal",
};

/**
 * POST /api/payment/create-session
 * Body: { plan: "operasyon", billingPeriod: "monthly" }
 *
 * PayTR iframe token oluşturur.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthUser();
    if (!auth) {
      return NextResponse.json({ error: "Oturum gerekli" }, { status: 401 });
    }

    const body = await request.json();
    const { plan, billingPeriod } = body as {
      plan: string;
      billingPeriod: string;
    };

    if (!VALID_PLANS.includes(plan as Plan)) {
      return NextResponse.json({ error: "Geçersiz plan" }, { status: 400 });
    }
    if (!VALID_PERIODS.includes(billingPeriod as BillingPeriod)) {
      return NextResponse.json({ error: "Geçersiz dönem" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: auth.userId },
      select: {
        email: true,
        firstName: true,
        lastName: true,
        company: true,
      },
    });
    if (!user) {
      return NextResponse.json(
        { error: "Kullanıcı bulunamadı" },
        { status: 404 }
      );
    }

    const typedPlan = plan as Plan;
    const typedPeriod = billingPeriod as BillingPeriod;
    const amountInKurus = getPriceInKurus(typedPlan, typedPeriod);
    const merchantOid = generateMerchantOid();

    // Kullanıcı IP adresi
    const userIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    // Sepet verisi
    const periodLabel = typedPeriod === "annual" ? "Yıllık" : "Aylık";
    const basket = encodeBasket([
      [
        `TradeGate ${PLAN_LABELS[typedPlan]} Plan (${periodLabel})`,
        amountInKurus.toString(),
        1,
      ],
    ]);

    // URL'ler
    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    // Payment kaydı oluştur (PayTR çağrısından ÖNCE)
    const payment = await prisma.payment.create({
      data: {
        userId: auth.userId,
        merchantOid,
        amountInKurus,
        currency: "TL",
        status: "pending",
        plan: typedPlan,
        billingPeriod: typedPeriod,
        testMode: process.env.PAYTR_TEST_MODE === "1",
      },
    });

    // PayTR'den iframe token iste
    const result = await createIframeToken({
      userIp,
      merchantOid,
      email: user.email,
      paymentAmount: amountInKurus,
      currency: "TL",
      userBasket: basket,
      noInstallment: "0",
      maxInstallment: "0",
      userName: `${user.firstName} ${user.lastName}`,
      userAddress: user.company || "Türkiye",
      userPhone: "05000000000",
      merchantOkUrl: `${origin}/ayarlar?payment=success`,
      merchantFailUrl: `${origin}/ayarlar?payment=failed`,
    });

    if (!result.success) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: "failed", failedAt: new Date() },
      });
      return NextResponse.json({ error: result.error }, { status: 502 });
    }

    // Token'ı kaydet
    await prisma.payment.update({
      where: { id: payment.id },
      data: { paytrToken: result.token },
    });

    return NextResponse.json({
      token: result.token,
      merchantOid,
      iframeUrl: `https://www.paytr.com/odeme/guvenli/${result.token}`,
    });
  } catch (err) {
    console.error("[Payment] Session oluşturma hatası:", err);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}

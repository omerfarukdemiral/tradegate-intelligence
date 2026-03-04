/**
 * Abonelik yönetimi — TradeGate Intelligence
 *
 * Trial kontrol, plan aktivasyonu, iptal ve durum sorgulama.
 */

import { prisma } from "@/lib/db";
import { PRICING_PLANS } from "@/lib/constants";
import type { Plan, BillingPeriod } from "@/lib/generated/prisma/client";

// ─── Fiyat Yardımcısı ───

const PLAN_NAME_MAP: Record<string, string> = {
  kesif: "Keşif",
  operasyon: "Operasyon",
  kurumsal: "Kurumsal",
};

/** Plan + dönem için kuruş cinsinden fiyat döner */
export function getPriceInKurus(
  plan: Plan,
  period: BillingPeriod
): number {
  const planName = PLAN_NAME_MAP[plan];
  const planData = PRICING_PLANS.find((p) => p.name === planName);
  if (!planData) throw new Error(`Bilinmeyen plan: ${plan}`);

  const priceInTL =
    period === "annual" ? planData.price.annual : planData.price.monthly;
  return priceInTL * 100;
}

// ─── Trial ───

export function isTrialExpired(
  trialEndsAt: Date | string | null
): boolean {
  if (!trialEndsAt) return true;
  const endDate =
    typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  return endDate.getTime() < Date.now();
}

export function getTrialDaysLeft(
  trialEndsAt: Date | string | null
): number {
  if (!trialEndsAt) return 0;
  const endDate =
    typeof trialEndsAt === "string" ? new Date(trialEndsAt) : trialEndsAt;
  const diff = endDate.getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

// ─── Aktivasyon ───

/** Başarılı ödeme sonrası abonelik oluşturur/günceller */
export async function activateSubscription(params: {
  userId: string;
  plan: Plan;
  billingPeriod: BillingPeriod;
  amountInKurus: number;
  paymentId: string;
}) {
  const { userId, plan, billingPeriod, amountInKurus, paymentId } = params;

  const now = new Date();
  const periodEnd = new Date(now);
  if (billingPeriod === "monthly") {
    periodEnd.setMonth(periodEnd.getMonth() + 1);
  } else {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  }

  // Subscription upsert (kullanıcı başına tek abonelik)
  const subscription = await prisma.subscription.upsert({
    where: { userId },
    update: {
      plan,
      billingPeriod,
      status: "active",
      amountInKurus,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      cancelledAt: null,
      cancelAtPeriodEnd: false,
    },
    create: {
      userId,
      plan,
      billingPeriod,
      status: "active",
      amountInKurus,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
    },
  });

  // User plan + subscription status güncelle
  await prisma.user.update({
    where: { id: userId },
    data: {
      plan,
      subscriptionStatus: "active",
    },
  });

  // Payment'ı subscription'a bağla
  await prisma.payment.update({
    where: { id: paymentId },
    data: { subscriptionId: subscription.id },
  });

  return subscription;
}

// ─── İptal ───

/** Dönem sonunda iptal — plan hemen değişmez */
export async function cancelSubscription(userId: string) {
  const subscription = await prisma.subscription.findUnique({
    where: { userId },
  });

  if (!subscription || subscription.status === "cancelled") {
    return null;
  }

  await prisma.subscription.update({
    where: { userId },
    data: {
      cancelAtPeriodEnd: true,
      cancelledAt: new Date(),
    },
  });

  return {
    cancelledAt: new Date(),
    periodEnd: subscription.currentPeriodEnd,
  };
}

// ─── Durum Sorgulama ───

export async function getSubscriptionDetails(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      plan: true,
      trialEndsAt: true,
      subscriptionStatus: true,
      subscription: true,
    },
  });

  if (!user) return null;

  const trialExpired = isTrialExpired(user.trialEndsAt);
  const trialDaysLeft = getTrialDaysLeft(user.trialEndsAt);

  return {
    plan: user.plan,
    subscriptionStatus:
      user.subscriptionStatus ?? (trialExpired ? null : "trialing"),
    trialEndsAt: user.trialEndsAt,
    trialExpired,
    trialDaysLeft,
    subscription: user.subscription
      ? {
          billingPeriod: user.subscription.billingPeriod,
          currentPeriodStart: user.subscription.currentPeriodStart,
          currentPeriodEnd: user.subscription.currentPeriodEnd,
          cancelAtPeriodEnd: user.subscription.cancelAtPeriodEnd,
          amountInKurus: user.subscription.amountInKurus,
        }
      : null,
  };
}

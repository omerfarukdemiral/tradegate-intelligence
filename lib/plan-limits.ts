/**
 * Plan-based feature limits for TradeGate Intelligence.
 * Used by API routes to enforce usage quotas.
 */

export const PLAN_LIMITS = {
  kesif: {
    watchedCountries: 3,
    reports: 5,
    watchRules: 3,
    comparison: 2, // max countries in comparison
  },
  operasyon: {
    watchedCountries: 10,
    reports: 30,
    watchRules: 10,
    comparison: 5,
  },
  kurumsal: {
    watchedCountries: 50,
    reports: -1, // unlimited
    watchRules: 50,
    comparison: 10,
  },
} as const;

export type PlanType = keyof typeof PLAN_LIMITS;

export function getPlanLimits(plan: string) {
  return PLAN_LIMITS[(plan as PlanType) ?? "kesif"] ?? PLAN_LIMITS.kesif;
}

export function isWithinLimit(current: number, limit: number): boolean {
  if (limit === -1) return true; // unlimited
  return current < limit;
}

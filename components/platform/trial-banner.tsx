"use client";

import { AlertCircle, Clock } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export function TrialBanner() {
  const { user } = useAuth();

  if (!user) return null;

  // Aktif abonelik varsa banner gösterme
  if (user.subscriptionStatus === "active") return null;

  // Trial süresi hesapla
  const trialEndsAt = user.trialEndsAt
    ? new Date(user.trialEndsAt)
    : null;
  const now = Date.now();
  const trialDaysLeft = trialEndsAt
    ? Math.max(
        0,
        Math.ceil((trialEndsAt.getTime() - now) / (1000 * 60 * 60 * 24))
      )
    : 0;
  const trialExpired = !trialEndsAt || trialEndsAt.getTime() < now;

  // Trial 3 günden fazla ise banner gösterme
  if (!trialExpired && trialDaysLeft > 3) return null;

  const isExpired = trialExpired;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-sm",
        isExpired
          ? "border border-tg-rose/20 bg-tg-rose/[0.06] text-tg-rose"
          : "border border-tg-amber/20 bg-tg-amber/[0.06] text-tg-amber"
      )}
    >
      <div className="flex items-center gap-2">
        {isExpired ? (
          <AlertCircle className="size-4 shrink-0" />
        ) : (
          <Clock className="size-4 shrink-0" />
        )}
        <span>
          {isExpired
            ? "Deneme süreniz doldu. Özelliklerden yararlanmaya devam etmek için bir plana abone olun."
            : `Deneme sürenizin bitmesine ${trialDaysLeft} gün kaldı.`}
        </span>
      </div>
      <a
        href="/ayarlar"
        className={cn(
          "shrink-0 text-xs font-semibold underline underline-offset-2",
          isExpired ? "text-tg-rose" : "text-tg-amber"
        )}
      >
        Plan Seç
      </a>
    </div>
  );
}

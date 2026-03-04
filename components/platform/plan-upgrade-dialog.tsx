"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Check,
  Loader2,
  AlertCircle,
  CreditCard,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { PRICING_PLANS } from "@/lib/constants";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type Step = "select" | "payment" | "success";

const PLAN_KEYS = ["kesif", "operasyon", "kurumsal"] as const;

const PLAN_ACCENTS: Record<string, { border: string; text: string; bg: string }> =
  {
    kesif: {
      border: "border-tg-sky/30",
      text: "text-tg-sky",
      bg: "bg-tg-sky/10",
    },
    operasyon: {
      border: "border-tg-violet/30",
      text: "text-tg-violet",
      bg: "bg-tg-violet/10",
    },
    kurumsal: {
      border: "border-tg-amber/30",
      text: "text-tg-amber",
      bg: "bg-tg-amber/10",
    },
  };

export function PlanUpgradeDialog() {
  const { user, refreshProfile } = useAuth();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("select");
  const [annual, setAnnual] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [iframeUrl, setIframeUrl] = useState("");
  const [merchantOid, setMerchantOid] = useState("");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentPlan = user?.plan ?? "kesif";

  const reset = useCallback(() => {
    setStep("select");
    setSelectedPlan(null);
    setLoading(false);
    setError("");
    setIframeUrl("");
    setMerchantOid("");
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const startPayment = async (plan: string) => {
    setSelectedPlan(plan);
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/payment/create-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          billingPeriod: annual ? "annual" : "monthly",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Ödeme oturumu oluşturulamadı");
        setLoading(false);
        return;
      }

      setIframeUrl(data.iframeUrl);
      setMerchantOid(data.merchantOid);
      setStep("payment");
      setLoading(false);

      // Poll payment status
      pollRef.current = setInterval(async () => {
        try {
          const statusRes = await fetch(
            `/api/payment/status/${data.merchantOid}`
          );
          if (!statusRes.ok) return;
          const statusData = await statusRes.json();

          if (statusData.payment?.status === "success") {
            if (pollRef.current) clearInterval(pollRef.current);
            pollRef.current = null;
            setStep("success");
            await refreshProfile();
            toast.success("Ödeme başarılı! Planınız güncellendi.");
            setTimeout(() => {
              setOpen(false);
              reset();
            }, 2000);
          } else if (statusData.payment?.status === "failed") {
            if (pollRef.current) clearInterval(pollRef.current);
            pollRef.current = null;
            setError("Ödeme başarısız oldu. Lütfen tekrar deneyin.");
            setStep("select");
          }
        } catch {
          // Polling hatası — sessizce devam et
        }
      }, 3000);
    } catch {
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-white/10 text-tg-cloud"
        >
          <Sparkles className="mr-1.5 size-3.5" />
          Plan Yükselt
        </Button>
      </DialogTrigger>

      <DialogContent
        className={cn(
          "border-white/[0.08] bg-tg-slate",
          step === "payment" ? "sm:max-w-2xl" : "sm:max-w-3xl"
        )}
      >
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-tg-snow">
            {step === "select" && "Planınızı Seçin"}
            {step === "payment" && (
              <button
                onClick={() => {
                  if (pollRef.current) clearInterval(pollRef.current);
                  pollRef.current = null;
                  setStep("select");
                  setIframeUrl("");
                }}
                className="flex items-center gap-2 text-tg-mist hover:text-tg-cloud transition-colors"
              >
                <ArrowLeft className="size-4" />
                <span className="font-serif text-lg text-tg-snow">
                  Ödeme
                </span>
              </button>
            )}
            {step === "success" && "Ödeme Başarılı"}
          </DialogTitle>
        </DialogHeader>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-tg-rose/10 px-3 py-2 text-sm text-tg-rose">
            <AlertCircle className="size-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Step 1 — Plan Selection */}
        {step === "select" && (
          <>
            {/* Billing toggle */}
            <div className="flex items-center justify-center gap-3">
              <span
                className={cn(
                  "text-sm transition-colors",
                  !annual ? "font-medium text-tg-snow" : "text-tg-mist"
                )}
              >
                Aylık
              </span>
              <Switch checked={annual} onCheckedChange={setAnnual} />
              <span
                className={cn(
                  "text-sm transition-colors",
                  annual ? "font-medium text-tg-snow" : "text-tg-mist"
                )}
              >
                Yıllık{" "}
                <span className="text-xs font-semibold text-tg-emerald">
                  %20 indirim
                </span>
              </span>
            </div>

            {/* Plan cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {PRICING_PLANS.map((plan, i) => {
                const key = PLAN_KEYS[i];
                const accent = PLAN_ACCENTS[key];
                const price = annual
                  ? plan.price.annual
                  : plan.price.monthly;
                const isCurrent = key === currentPlan;
                const isDowngrade =
                  PLAN_KEYS.indexOf(key) <
                  PLAN_KEYS.indexOf(currentPlan as typeof PLAN_KEYS[number]);

                return (
                  <div
                    key={key}
                    className={cn(
                      "relative rounded-xl border p-5 transition-all",
                      accent.border,
                      isCurrent
                        ? "bg-white/[0.03] opacity-60"
                        : "bg-tg-slate/60 hover:bg-white/[0.03]"
                    )}
                  >
                    {plan.highlighted && "badge" in plan && (
                      <Badge
                        className={cn(
                          "absolute -top-2.5 left-1/2 -translate-x-1/2 border-0 text-[9px] font-bold uppercase",
                          accent.bg,
                          accent.text
                        )}
                      >
                        {plan.badge}
                      </Badge>
                    )}

                    <div
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-[0.15em]",
                        accent.text
                      )}
                    >
                      {plan.name}
                    </div>

                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="font-serif text-2xl font-semibold text-tg-snow">
                        ₺{price.toLocaleString("tr-TR")}
                      </span>
                      <span className="text-xs text-tg-mist">/ay</span>
                    </div>

                    <p className="mt-2 text-xs text-tg-mist/70">
                      {plan.target}
                    </p>

                    <div className="my-3 border-t border-white/[0.06]" />

                    <ul className="space-y-1.5">
                      {plan.features.slice(0, 4).map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2"
                        >
                          <Check
                            className={cn(
                              "mt-0.5 size-3 shrink-0",
                              accent.text
                            )}
                          />
                          <span className="text-xs text-tg-cloud/80">
                            {feature}
                          </span>
                        </li>
                      ))}
                      {plan.features.length > 4 && (
                        <li className="text-xs text-tg-mist/50 pl-5">
                          +{plan.features.length - 4} daha...
                        </li>
                      )}
                    </ul>

                    <Button
                      className={cn(
                        "mt-4 w-full text-xs",
                        isCurrent
                          ? "bg-white/[0.06] text-tg-mist"
                          : plan.highlighted
                            ? "bg-tg-violet hover:bg-tg-violet/90 text-white"
                            : "bg-white/[0.06] text-tg-cloud hover:bg-white/[0.1]"
                      )}
                      size="sm"
                      disabled={isCurrent || isDowngrade || loading}
                      onClick={() => startPayment(key)}
                    >
                      {loading && selectedPlan === key ? (
                        <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                      ) : isCurrent ? (
                        "Mevcut Plan"
                      ) : isDowngrade ? (
                        "Alt Plan"
                      ) : (
                        <>
                          <CreditCard className="mr-1.5 size-3.5" />
                          Seç ve Öde
                        </>
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Step 2 — Payment iframe */}
        {step === "payment" && iframeUrl && (
          <div className="space-y-3">
            <div className="overflow-hidden rounded-lg border border-white/[0.06]">
              {/* eslint-disable-next-line @next/next/no-sync-scripts */}
              <iframe
                src={iframeUrl}
                id="paytriframe"
                frameBorder="0"
                scrolling="no"
                className="w-full bg-white"
                style={{ minHeight: 460 }}
              />
            </div>
            <p className="text-center text-[11px] text-tg-mist/50">
              Ödeme güvenli bağlantı üzerinden PayTR altyapısı ile
              işlenmektedir.
            </p>
          </div>
        )}

        {/* Step 3 — Success */}
        {step === "success" && (
          <div className="flex flex-col items-center gap-3 py-8">
            <div className="flex size-14 items-center justify-center rounded-full bg-tg-emerald/15">
              <Check className="size-7 text-tg-emerald" />
            </div>
            <p className="text-sm font-medium text-tg-cloud">
              Ödemeniz başarıyla tamamlandı
            </p>
            <p className="text-xs text-tg-mist">
              Planınız güncellendi. İyi ihracatlar!
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

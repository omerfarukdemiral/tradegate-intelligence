"use client";

import { useState } from "react";
import { PRICING_PLANS } from "@/lib/constants";
import { SectionWrapper } from "@/components/shared/section-wrapper";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const planAccents = [
  {
    border: "border-tg-sky/20",
    badge: "bg-tg-sky/10 text-tg-sky",
    icon: "text-tg-sky",
    glow: "",
  },
  {
    border: "border-tg-violet/30",
    badge: "bg-tg-violet/10 text-tg-violet",
    icon: "text-tg-violet",
    glow: "shadow-[0_0_40px_rgba(139,92,246,0.08)]",
  },
  {
    border: "border-tg-amber/20",
    badge: "bg-tg-amber/10 text-tg-amber",
    icon: "text-tg-amber",
    glow: "",
  },
];

export function PricingSection() {
  const [annual, setAnnual] = useState(false);

  return (
    <SectionWrapper id="fiyatlandirma">
      <div className="mb-14 text-center">
        <h2 className="font-serif text-3xl font-medium text-tg-snow sm:text-4xl">
          Planınızı Seçin
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-tg-mist">
          Devlet e-ihracat destekleri ile maliyetin %50-70&apos;i geri alınabilir
        </p>

        {/* Toggle */}
        <div className="mt-8 flex items-center justify-center gap-3">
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
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        {PRICING_PLANS.map((plan, i) => {
          const accent = planAccents[i];
          const price = annual ? plan.price.annual : plan.price.monthly;

          return (
            <div
              key={plan.name}
              className={cn(
                "relative rounded-2xl border bg-tg-slate/40 p-8 transition-all",
                accent.border,
                accent.glow,
                plan.highlighted && "scale-[1.02] lg:scale-105"
              )}
            >
              {plan.highlighted && "badge" in plan && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-tg-violet px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    {plan.badge}
                  </span>
                </div>
              )}

              <h3
                className={cn(
                  "text-xs font-bold uppercase tracking-[0.15em]",
                  accent.icon
                )}
              >
                {plan.name}
              </h3>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-serif text-4xl font-semibold text-tg-snow">
                  ₺{price.toLocaleString("tr-TR")}
                </span>
                <span className="text-sm text-tg-mist">/ay</span>
              </div>
              <div className="mt-1 text-xs text-tg-mist/60">
                {plan.usdEquiv}/ay
              </div>

              <p className="mt-4 text-sm text-tg-mist">{plan.target}</p>

              <div className="my-6 border-t border-white/[0.06]" />

              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5">
                    <Check
                      className={cn("mt-0.5 size-4 shrink-0", accent.icon)}
                    />
                    <span className="text-sm text-tg-cloud">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className={cn(
                  "mt-8 w-full",
                  plan.highlighted
                    ? "bg-tg-violet hover:bg-tg-violet/90 text-white"
                    : "bg-white/[0.06] text-tg-cloud hover:bg-white/[0.1]"
                )}
                size="lg"
              >
                {plan.cta}
              </Button>
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}

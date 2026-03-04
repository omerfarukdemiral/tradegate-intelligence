"use client";

import { useState } from "react";
import { Globe, TrendingUp, FileText, Bell, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth-context";

const STEPS = [
  {
    icon: Globe,
    iconColor: "text-tg-sky",
    iconBg: "bg-tg-sky/10",
    title: "Hedef Ülkenizi Seçin",
    description:
      "Dashboard'da \"Ülke Ekle\" butonuyla ihracat hedefi ülkeleri takibe alın. Risk, döviz ve takvim verilerini anlık görüntüleyin.",
  },
  {
    icon: TrendingUp,
    iconColor: "text-tg-amber",
    iconBg: "bg-tg-amber/10",
    title: "Verileri Analiz Edin",
    description:
      "Ülke profillerinde ekonomik göstergeleri, döviz trendlerini ve ticaret hacimlerini inceleyin. Karşılaştırma modülüyle ülkeleri yan yana kıyaslayın.",
  },
  {
    icon: FileText,
    iconColor: "text-tg-violet",
    iconBg: "bg-tg-violet/10",
    title: "Raporlar Oluşturun",
    description:
      "Tek tıkla PDF ihracat analiz raporları oluşturun. Sunumlarınızda ve toplantılarınızda kullanın.",
  },
  {
    icon: Bell,
    iconColor: "text-tg-emerald",
    iconBg: "bg-tg-emerald/10",
    title: "Uyarıları Yönetin",
    description:
      "Döviz, risk ve tatil uyarı kuralları oluşturun. Kritik değişikliklerde otomatik bildirim alın ve aksiyona geçin.",
  },
];

export function OnboardingDialog() {
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(true);

  // Don't show if user not loaded, or onboarding already done
  if (!user || user.onboardingDone || !open) return null;

  const currentStep = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const markDone = async () => {
    setOpen(false);
    try {
      await fetch("/api/user/onboarding", { method: "POST" });
      await refreshProfile();
    } catch {
      // ignore
    }
  };

  const handleNext = () => {
    if (isLast) {
      markDone();
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) markDone(); }}>
      <DialogContent className="border-white/[0.08] bg-tg-slate sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-tg-snow">
            TradeGate Intelligence&apos;a Hoş Geldiniz
          </DialogTitle>
        </DialogHeader>

        {/* Step indicator */}
        <div className="flex gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-tg-emerald" : "bg-white/[0.06]"
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <div className="py-4 text-center">
          <div
            className={`mx-auto flex size-14 items-center justify-center rounded-xl ${currentStep.iconBg}`}
          >
            <currentStep.icon className={`size-7 ${currentStep.iconColor}`} />
          </div>
          <h3 className="mt-4 font-serif text-lg font-medium text-tg-snow">
            {currentStep.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-tg-mist">
            {currentStep.description}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => markDone()}
            className="text-xs text-tg-mist/50 transition-colors hover:text-tg-mist"
          >
            Atla
          </button>
          <Button size="sm" onClick={handleNext}>
            {isLast ? "Başla" : "İleri"}
            <ArrowRight className="ml-1.5 size-3.5" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

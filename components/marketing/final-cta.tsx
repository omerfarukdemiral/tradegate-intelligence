import { Button } from "@/components/ui/button";
import { ArrowRight, CreditCard, Clock, ShieldCheck } from "lucide-react";

const trustSignals = [
  { icon: Clock, label: "14 gün ücretsiz deneme" },
  { icon: CreditCard, label: "Kredi kartı gerekmez" },
  { icon: ShieldCheck, label: "İstediğiniz zaman iptal" },
];

export function FinalCta() {
  return (
    <section className="relative overflow-hidden">
      {/* Gradient background */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-tg-ink via-tg-slate/30 to-tg-ink" />

      <div className="relative mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl font-medium text-tg-snow sm:text-4xl">
          İhracat kararlarınızı şansa bırakmayın
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-tg-mist">
          190+ ülke verisi, aksiyon kartları ve döviz uyarıları ile ihracatınızı
          büyütün.
        </p>

        <Button
          size="lg"
          className="mt-8 h-13 bg-tg-emerald px-10 text-base font-semibold text-white shadow-[0_0_32px_rgba(16,185,129,0.25)] hover:bg-tg-emerald/90 hover:shadow-[0_0_40px_rgba(16,185,129,0.35)]"
        >
          Ücretsiz Başla
          <ArrowRight className="ml-1.5 size-4" />
        </Button>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          {trustSignals.map((signal) => (
            <div
              key={signal.label}
              className="flex items-center gap-2 text-sm text-tg-mist/60"
            >
              <signal.icon className="size-4 text-tg-emerald/60" />
              {signal.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { Button } from "@/components/ui/button";
import { ArrowRight, BadgePercent } from "lucide-react";

export function IncentiveCta() {
  return (
    <section className="relative overflow-hidden border-y border-tg-emerald/10 bg-tg-emerald/[0.03]">
      {/* Background glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-tg-emerald/[0.06] blur-[100px]" />

      <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl bg-tg-emerald/10">
          <BadgePercent className="size-7 text-tg-emerald" />
        </div>

        <div className="mb-4 font-serif text-5xl font-semibold text-tg-emerald sm:text-6xl">
          %50-70
        </div>

        <h2 className="font-serif text-2xl font-medium text-tg-snow sm:text-3xl">
          Devlet Desteği Maliyetinizi Karşılıyor
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-tg-mist">
          KOSGEB ve TİM e-ihracat destekleri kapsamında, TradeGate raporlarının
          maliyetinin %50-70&apos;i devlet tarafından karşılanmaktadır. Yıllık
          aboneliğiniz fiilen yarı fiyatına düşer.
        </p>

        <Button
          size="lg"
          className="mt-8 h-12 bg-tg-emerald px-8 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(16,185,129,0.2)] hover:bg-tg-emerald/90"
        >
          Destekten Faydalanın
          <ArrowRight className="ml-1 size-4" />
        </Button>
      </div>
    </section>
  );
}

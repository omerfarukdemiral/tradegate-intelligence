import { PROBLEMS_SOLUTIONS } from "@/lib/constants";
import { SectionWrapper } from "@/components/shared/section-wrapper";
import { AlertTriangle, ArrowDown, Zap } from "lucide-react";

export function ProblemSolution() {
  return (
    <SectionWrapper>
      <div className="mb-14 text-center">
        <h2 className="font-serif text-3xl font-medium text-tg-snow sm:text-4xl">
          Sorunu biliyoruz, çözümü de
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-tg-mist">
          Türk ihracatçılarının karşılaştığı en yaygın 3 engel ve TradeGate
          çözümleri
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {PROBLEMS_SOLUTIONS.map((item, i) => (
          <div
            key={i}
            className="group relative overflow-hidden rounded-xl border border-white/[0.06] bg-tg-slate/40"
          >
            {/* Problem */}
            <div className="border-b border-white/[0.06] p-6">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-tg-rose/10">
                  <AlertTriangle className="size-3.5 text-tg-rose" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-tg-rose">
                  Problem
                </span>
              </div>
              <p className="text-sm leading-relaxed text-tg-mist">
                {item.problem}
              </p>
            </div>

            {/* Arrow divider */}
            <div className="flex justify-center -my-3 relative z-10">
              <div className="flex size-6 items-center justify-center rounded-full border border-white/[0.08] bg-tg-ink">
                <ArrowDown className="size-3 text-tg-emerald" />
              </div>
            </div>

            {/* Solution */}
            <div className="p-6">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-lg bg-tg-emerald/10">
                  <Zap className="size-3.5 text-tg-emerald" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-tg-emerald">
                  TradeGate Çözümü
                </span>
              </div>
              <p className="text-sm leading-relaxed text-tg-cloud">
                {item.solution}
              </p>
            </div>

            {/* Hover glow */}
            <div className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-b from-tg-emerald/[0.03] to-transparent" />
          </div>
        ))}
      </div>
    </SectionWrapper>
  );
}

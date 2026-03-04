import { HOW_IT_WORKS_STEPS } from "@/lib/constants";
import { SectionWrapper } from "@/components/shared/section-wrapper";
import { Globe, BarChart3, Rocket } from "lucide-react";

const stepIcons = [Globe, BarChart3, Rocket];

export function HowItWorks() {
  return (
    <SectionWrapper id="nasil-calisir" className="relative">
      <div className="mb-14 text-center">
        <h2 className="font-serif text-3xl font-medium text-tg-snow sm:text-4xl">
          Nasıl Çalışır?
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-tg-mist">
          Üç basit adımda ihracat kararlarınızı veriye dayandırın
        </p>
      </div>

      <div className="relative grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
        {/* Connector line — desktop only */}
        <div className="pointer-events-none absolute left-0 right-0 top-16 hidden h-px md:block">
          <div className="mx-auto max-w-lg border-t border-dashed border-white/[0.08]" />
        </div>

        {HOW_IT_WORKS_STEPS.map((step, i) => {
          const Icon = stepIcons[i];
          return (
            <div key={step.step} className="relative text-center">
              {/* Step number + icon */}
              <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl border border-tg-emerald/20 bg-tg-emerald/[0.08]">
                <Icon className="size-6 text-tg-emerald" />
              </div>

              {/* Step number badge */}
              <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-tg-emerald text-[10px] font-bold text-white">
                  {step.step}
                </span>
              </div>

              <h3 className="mb-2 text-lg font-semibold text-tg-snow">
                {step.title}
              </h3>
              <p className="mx-auto max-w-xs text-sm leading-relaxed text-tg-mist">
                {step.description}
              </p>
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}

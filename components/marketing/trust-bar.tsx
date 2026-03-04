import { TRUST_SOURCES } from "@/lib/constants";
import { Database } from "lucide-react";

export function TrustBar() {
  return (
    <section className="border-y border-white/[0.06] bg-tg-slate/20">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="mb-6 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-tg-mist/50">
          Güvenilir Veri Kaynaklarıyla Çalışır
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {TRUST_SOURCES.map((source) => (
            <div key={source} className="flex items-center gap-2">
              <Database className="size-3.5 text-tg-mist/30" />
              <span className="text-sm font-medium text-tg-mist/40 transition-colors hover:text-tg-mist/60">
                {source}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

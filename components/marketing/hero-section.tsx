import { Button } from "@/components/ui/button";
import { ArrowRight, Globe, TrendingUp, Shield, ChevronRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Layered background atmosphere */}
      <div className="pointer-events-none absolute inset-0">
        {/* Primary emerald glow — top center */}
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-tg-emerald/[0.07] blur-[120px]" />
        {/* Secondary sky accent — right side */}
        <div className="absolute right-0 top-1/4 h-[400px] w-[400px] translate-x-1/3 rounded-full bg-tg-sky/[0.04] blur-[100px]" />
        {/* Subtle grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-20 sm:px-6 sm:pt-28 lg:px-8 lg:pt-32">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left content */}
          <div>
            {/* Overline badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-tg-emerald/20 bg-tg-emerald/[0.08] px-4 py-1.5">
              <div className="size-1.5 animate-pulse rounded-full bg-tg-emerald" />
              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-tg-emerald">
                Aksiyon Odaklı İhracat Zekası
              </span>
            </div>

            {/* H1 Heading */}
            <h1 className="font-serif text-[2.25rem] font-medium leading-[1.15] tracking-tight text-tg-snow sm:text-5xl lg:text-[3.5rem]">
              &ldquo;Bu ülkeyle iş yapmalı mıyım?&rdquo; sorusuna{" "}
              <span className="relative inline-block text-tg-emerald">
                veriyle
                <svg
                  className="absolute -bottom-1 left-0 w-full"
                  height="6"
                  viewBox="0 0 200 6"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 5C40 1 60 1 100 3C140 5 160 1 200 3"
                    stroke="#10B981"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeOpacity="0.4"
                  />
                </svg>
              </span>{" "}
              cevap verin
            </h1>

            {/* Subtitle */}
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-tg-mist sm:text-xl">
              Türk KOBİ ihracatçıları için ülke analizi, döviz takibi, sevkiyat
              planlaması —{" "}
              <span className="text-tg-cloud">tek platformda.</span>
            </p>

            {/* Stats row */}
            <div className="mt-8 flex items-center gap-6 border-l-2 border-tg-emerald/30 pl-4">
              {[
                { value: "190+", label: "Ülke" },
                { value: "₺46", label: "API /ay" },
                { value: "%70", label: "Devlet desteği" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="font-serif text-xl font-semibold text-tg-snow sm:text-2xl">
                    {stat.value}
                  </div>
                  <div className="text-xs text-tg-mist">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Button
                size="lg"
                className="h-12 rounded-lg bg-tg-emerald px-8 text-[15px] font-semibold text-white shadow-[0_0_24px_rgba(16,185,129,0.25)] transition-all hover:bg-tg-emerald/90 hover:shadow-[0_0_32px_rgba(16,185,129,0.35)]"
              >
                Ücretsiz Başla
                <ArrowRight className="ml-1 size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 rounded-lg border-white/10 bg-white/[0.03] px-8 text-[15px] text-tg-cloud backdrop-blur-sm hover:border-white/20 hover:bg-white/[0.06]"
              >
                Nasıl Çalışır?
              </Button>
            </div>
          </div>

          {/* Right — Dashboard preview mockup */}
          <div className="relative">
            {/* Glow behind the mockup */}
            <div className="pointer-events-none absolute -inset-4 rounded-2xl bg-tg-emerald/[0.06] blur-2xl" />

            <div className="relative rounded-xl border border-white/[0.08] bg-tg-slate/80 p-1.5 shadow-2xl shadow-black/40 backdrop-blur-sm">
              {/* Mockup top bar */}
              <div className="flex items-center justify-between rounded-t-lg border-b border-white/[0.06] bg-tg-ink/60 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <div className="size-2.5 rounded-full bg-tg-rose/60" />
                  <div className="size-2.5 rounded-full bg-tg-amber/60" />
                  <div className="size-2.5 rounded-full bg-tg-emerald/60" />
                </div>
                <div className="flex items-center gap-1.5 rounded-md bg-white/[0.04] px-3 py-1">
                  <Globe className="size-3 text-tg-mist/50" />
                  <span className="text-[10px] text-tg-mist/50">
                    app.tradegate.io/dashboard
                  </span>
                </div>
                <div className="w-14" />
              </div>

              {/* Mockup content area */}
              <div className="rounded-b-lg bg-tg-ink/40 p-4">
                {/* Stats bar */}
                <div className="mb-4 grid grid-cols-3 gap-2">
                  {[
                    {
                      label: "İzlenen Ülkeler",
                      value: "12",
                      icon: Globe,
                      color: "text-tg-sky",
                    },
                    {
                      label: "Risk Skoru Ort.",
                      value: "6.4",
                      icon: Shield,
                      color: "text-tg-emerald",
                    },
                    {
                      label: "Döviz Trendi",
                      value: "+2.3%",
                      icon: TrendingUp,
                      color: "text-tg-amber",
                    },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"
                    >
                      <div className="mb-1.5 flex items-center gap-1.5">
                        <stat.icon className={`size-3 ${stat.color}`} />
                        <span className="text-[9px] uppercase tracking-wider text-tg-mist/60">
                          {stat.label}
                        </span>
                      </div>
                      <div className="font-serif text-lg font-semibold text-tg-snow">
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Country cards */}
                <div className="space-y-2">
                  {[
                    {
                      flag: "🇩🇪",
                      name: "Almanya",
                      risk: "Düşük",
                      riskColor: "bg-tg-emerald/15 text-tg-emerald",
                      currency: "EUR/TRY",
                      change: "+1.8%",
                      changeColor: "text-tg-emerald",
                      volume: "$20.4B",
                    },
                    {
                      flag: "🇮🇶",
                      name: "Irak",
                      risk: "Orta",
                      riskColor: "bg-tg-amber/15 text-tg-amber",
                      currency: "IQD/TRY",
                      change: "-0.4%",
                      changeColor: "text-tg-rose",
                      volume: "$13.7B",
                    },
                    {
                      flag: "🇬🇧",
                      name: "İngiltere",
                      risk: "Düşük",
                      riskColor: "bg-tg-emerald/15 text-tg-emerald",
                      currency: "GBP/TRY",
                      change: "+0.7%",
                      changeColor: "text-tg-emerald",
                      volume: "$15.2B",
                    },
                  ].map((country) => (
                    <div
                      key={country.name}
                      className="group flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.02] px-3.5 py-2.5 transition-colors hover:border-white/[0.08] hover:bg-white/[0.04]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{country.flag}</span>
                        <div>
                          <div className="text-sm font-medium text-tg-cloud">
                            {country.name}
                          </div>
                          <div className="text-[10px] text-tg-mist/60">
                            Ticaret: {country.volume}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${country.riskColor}`}
                        >
                          {country.risk}
                        </span>
                        <div className="text-right">
                          <div className="text-[10px] text-tg-mist/50">
                            {country.currency}
                          </div>
                          <div
                            className={`text-xs font-semibold ${country.changeColor}`}
                          >
                            {country.change}
                          </div>
                        </div>
                        <ChevronRight className="size-3.5 text-tg-mist/30 transition-colors group-hover:text-tg-mist/60" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Mini chart mockup */}
                <div className="mt-3 rounded-lg border border-white/[0.04] bg-white/[0.02] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-tg-mist/60">
                      EUR/TRY — 30 Gün
                    </span>
                    <span className="text-xs font-semibold text-tg-emerald">
                      36.42 ₺
                    </span>
                  </div>
                  {/* SVG sparkline */}
                  <svg
                    viewBox="0 0 300 50"
                    className="h-10 w-full"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="chartGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#10B981"
                          stopOpacity="0.2"
                        />
                        <stop
                          offset="100%"
                          stopColor="#10B981"
                          stopOpacity="0"
                        />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,35 C20,32 40,38 60,30 C80,22 100,28 120,25 C140,22 160,18 180,20 C200,22 220,15 240,12 C260,10 280,8 300,10"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M0,35 C20,32 40,38 60,30 C80,22 100,28 120,25 C140,22 160,18 180,20 C200,22 220,15 240,12 C260,10 280,8 300,10 L300,50 L0,50 Z"
                      fill="url(#chartGrad)"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Floating accent label */}
            <div className="absolute -bottom-3 -right-2 rounded-lg border border-tg-emerald/20 bg-tg-ink/90 px-3 py-2 shadow-xl backdrop-blur-sm sm:-right-4">
              <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-full bg-tg-emerald/15">
                  <TrendingUp className="size-3.5 text-tg-emerald" />
                </div>
                <div>
                  <div className="text-[10px] text-tg-mist/60">
                    Aksiyon Önerisi
                  </div>
                  <div className="text-xs font-semibold text-tg-emerald">
                    Sevkiyat Penceresi Açık
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

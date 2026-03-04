import { SectionWrapper } from "@/components/shared/section-wrapper";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRightLeft,
  TrendingUp,
  FileCheck,
  ChevronRight,
  Shield,
  Target,
} from "lucide-react";

const features = [
  {
    badge: "Pazar Analizi",
    title: "Sektörüne Özel Pazar Verisi",
    description:
      "Hedef ülkenin sektörünüzden ne kadar ithal ettiğini, Türkiye'nin pazar payını ve en büyük rakipleri görün. HS kodu bazında kişiselleştirilmiş analiz.",
    accentColor: "tg-violet",
    icon: Target,
    mockup: "market",
  },
  {
    badge: "Karşılaştırma",
    title: "Ülkeleri Yan Yana Kıyasla",
    description:
      "2-5 hedef ülkeyi risk, pazar uygunluğu, döviz ve ticaret hacmi üzerinden karşılaştırın. Veriyle karar verin.",
    accentColor: "tg-sky",
    icon: ArrowRightLeft,
    mockup: "comparison",
  },
  {
    badge: "Döviz",
    title: "Döviz Takibi & Uyarılar",
    description:
      "170+ para birimi için gerçek zamanlı kur takibi, volatilite skoru ve hedge zamanlaması önerileri alın.",
    accentColor: "tg-amber",
    icon: TrendingUp,
    mockup: "currency",
  },
  {
    badge: "Aksiyon",
    title: "İhracat Aksiyon Kartları",
    description:
      "Sevkiyat penceresi, ödeme yöntemi önerisi, gümrük maliyeti tahmini — tek kartta tüm aksiyonlar.",
    accentColor: "tg-emerald",
    icon: FileCheck,
    mockup: "action",
  },
];

function ComparisonMockup() {
  return (
    <div className="space-y-2">
      {[
        { flag: "🇩🇪", name: "Almanya", risk: 2.1, trade: "$20.4B", color: "text-tg-emerald" },
        { flag: "🇮🇹", name: "İtalya", risk: 3.4, trade: "$12.9B", color: "text-tg-emerald" },
        { flag: "🇮🇶", name: "Irak", risk: 6.8, trade: "$13.7B", color: "text-tg-amber" },
      ].map((c) => (
        <div
          key={c.name}
          className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-2.5"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-lg">{c.flag}</span>
            <span className="text-sm font-medium text-tg-cloud">{c.name}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[9px] uppercase text-tg-mist/50">Risk</div>
              <div className={`text-sm font-semibold ${c.color}`}>{c.risk}</div>
            </div>
            <div className="text-right">
              <div className="text-[9px] uppercase text-tg-mist/50">Hacim</div>
              <div className="text-sm font-medium text-tg-cloud">{c.trade}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CurrencyMockup() {
  return (
    <div className="space-y-3">
      {[
        { pair: "EUR/TRY", rate: "36.42", change: "+1.8%", positive: true },
        { pair: "USD/TRY", rate: "34.18", change: "+0.4%", positive: true },
        { pair: "GBP/TRY", rate: "43.51", change: "-0.2%", positive: false },
      ].map((c) => (
        <div
          key={c.pair}
          className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-2.5"
        >
          <span className="text-sm font-medium text-tg-cloud">{c.pair}</span>
          <div className="flex items-center gap-3">
            <span className="font-serif text-base font-semibold text-tg-snow">
              {c.rate}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                c.positive
                  ? "bg-tg-emerald/15 text-tg-emerald"
                  : "bg-tg-rose/15 text-tg-rose"
              }`}
            >
              {c.change}
            </span>
          </div>
        </div>
      ))}
      {/* Mini sparkline */}
      <svg viewBox="0 0 200 40" className="mt-2 h-8 w-full" aria-hidden="true">
        <path
          d="M0,30 C30,28 50,35 80,20 C110,5 130,15 160,12 C175,10 190,8 200,10"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function ActionMockup() {
  return (
    <div className="space-y-2.5">
      <div className="rounded-lg border border-tg-emerald/20 bg-tg-emerald/[0.05] p-3">
        <div className="mb-2 flex items-center gap-2">
          <Shield className="size-3.5 text-tg-emerald" />
          <span className="text-xs font-semibold text-tg-emerald">
            Almanya → Tekstil İhracatı
          </span>
        </div>
        <div className="space-y-1.5 text-[11px] text-tg-mist">
          <div className="flex justify-between">
            <span>Sevkiyat Penceresi</span>
            <span className="font-medium text-tg-cloud">15 Eyl — 20 Eki</span>
          </div>
          <div className="flex justify-between">
            <span>Ödeme Yöntemi</span>
            <span className="font-medium text-tg-cloud">LC (30 gün)</span>
          </div>
          <div className="flex justify-between">
            <span>Tahmini Gümrük</span>
            <span className="font-medium text-tg-cloud">$1,800</span>
          </div>
          <div className="flex justify-between">
            <span>Genel Risk</span>
            <span className="font-medium text-tg-emerald">Düşük</span>
          </div>
        </div>
      </div>
      <div className="rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-2 text-[10px] text-tg-amber">
        ⚠ Noel sezonu yaklaşıyor — 15 Eylül&apos;e kadar sevkiyat önerilir
      </div>
    </div>
  );
}

function MarketMockup() {
  return (
    <div className="space-y-2.5">
      <div className="rounded-lg border border-tg-violet/20 bg-tg-violet/[0.05] p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-tg-violet">
            Almanya — Tekstil (HS 62)
          </span>
          <span className="rounded-full bg-tg-emerald/15 px-2 py-0.5 text-[10px] font-bold text-tg-emerald">
            82/100
          </span>
        </div>
        <div className="space-y-1.5 text-[11px] text-tg-mist">
          <div className="flex justify-between">
            <span>Toplam İthalat</span>
            <span className="font-medium text-tg-cloud">$4.2B</span>
          </div>
          <div className="flex justify-between">
            <span>Türkiye Payı</span>
            <span className="font-medium text-tg-violet">%8.3 — #4</span>
          </div>
          <div className="flex justify-between">
            <span>Lider Rakip</span>
            <span className="font-medium text-tg-cloud">Çin %28.4</span>
          </div>
        </div>
      </div>
      {[
        { flag: "🇩🇪", name: "Almanya", score: 82, color: "text-tg-emerald" },
        { flag: "🇬🇧", name: "İngiltere", score: 71, color: "text-tg-sky" },
        { flag: "🇮🇹", name: "İtalya", score: 68, color: "text-tg-sky" },
      ].map((c) => (
        <div
          key={c.name}
          className="flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.02] px-3 py-2"
        >
          <div className="flex items-center gap-2">
            <span>{c.flag}</span>
            <span className="text-xs text-tg-cloud">{c.name}</span>
          </div>
          <span className={`text-sm font-bold ${c.color}`}>{c.score}</span>
        </div>
      ))}
    </div>
  );
}

const mockupRenderers: Record<string, () => React.JSX.Element> = {
  market: MarketMockup,
  comparison: ComparisonMockup,
  currency: CurrencyMockup,
  action: ActionMockup,
};

export function FeatureShowcase() {
  return (
    <SectionWrapper id="ozellikler">
      <div className="mb-14 text-center">
        <h2 className="font-serif text-3xl font-medium text-tg-snow sm:text-4xl">
          İhracat Kararlarınız İçin Her Şey
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-tg-mist">
          Sektörel pazar analizinden rekabet haritasına, döviz takibinden
          aksiyon kartlarına kadar
        </p>
      </div>

      <div className="space-y-16">
        {features.map((feature, i) => {
          const Icon = feature.icon;
          const Mockup = mockupRenderers[feature.mockup];
          const isReversed = i % 2 === 1;

          return (
            <div
              key={feature.badge}
              className={`grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16 ${
                isReversed ? "lg:direction-rtl" : ""
              }`}
            >
              {/* Text content */}
              <div className={isReversed ? "lg:order-2" : ""}>
                <Badge
                  variant="outline"
                  className={`mb-4 border-${feature.accentColor}/20 bg-${feature.accentColor}/10 text-${feature.accentColor}`}
                >
                  <Icon className="mr-1.5 size-3" />
                  {feature.badge}
                </Badge>
                <h3 className="font-serif text-2xl font-medium text-tg-snow sm:text-3xl">
                  {feature.title}
                </h3>
                <p className="mt-4 max-w-md text-base leading-relaxed text-tg-mist">
                  {feature.description}
                </p>
                <a
                  href="#fiyatlandirma"
                  className={`mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-${feature.accentColor} hover:underline`}
                >
                  Detayları Gör
                  <ChevronRight className="size-3.5" />
                </a>
              </div>

              {/* Mockup */}
              <div className={isReversed ? "lg:order-1" : ""}>
                <div className="rounded-xl border border-white/[0.06] bg-tg-slate/50 p-5">
                  <Mockup />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}

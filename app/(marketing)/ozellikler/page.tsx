import type { Metadata } from "next";
import Link from "next/link";
import {
  Globe,
  TrendingUp,
  Calendar,
  Shield,
  FileText,
  Bell,
  ArrowRightLeft,
  BarChart3,
  Clock,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Özellikler — TradeGate Intelligence",
  description:
    "TradeGate Intelligence'ın sunduğu tüm özellikler: ülke analizi, döviz takibi, aksiyon kartları, PDF raporlar ve daha fazlası.",
};

const FEATURE_CATEGORIES = [
  {
    title: "Ülke Analizi",
    description: "190+ ülke için kapsamlı ekonomik ve ticari veri analizi",
    icon: Globe,
    color: "tg-sky",
    features: [
      "GDP, enflasyon, işsizlik gibi 15+ ekonomik gösterge",
      "World Bank Governance göstergeleri ile risk skoru",
      "Lojistik Performans Endeksi (LPI) değerlendirmesi",
      "UN Comtrade ticaret hacmi ve sektör verileri",
      "Nüfus, dil, para birimi gibi genel bilgiler",
    ],
  },
  {
    title: "Döviz Takibi",
    description: "ECB verisiyle anlık döviz kurları ve trend analizi",
    icon: TrendingUp,
    color: "tg-amber",
    features: [
      "Frankfurter (ECB) kaynaklı güncel döviz kurları",
      "7 ve 30 günlük trend grafikleri (Recharts)",
      "Döviz volatilite uyarıları",
      "Hedge aciliyet değerlendirmesi",
      "Forward kontrat ve opsiyon önerileri",
    ],
  },
  {
    title: "İhracat Aksiyon Kartı",
    description: "Ülkeye özel somut ihracat aksiyonları ve öneriler",
    icon: Zap,
    color: "tg-emerald",
    features: [
      "Ödeme yöntemi tavsiyesi (LC, TT, DP, CAD, OA)",
      "Optimal sevkiyat zamanlaması (hava + takvim + döviz)",
      "Gümrük tahmini ve gerekli belgeler listesi",
      "Ticaret anlaşması ve tarife bilgileri",
      "Risk değerlendirmesi ve sigorta önerisi",
      "PDF olarak indirilebilir aksiyon raporu",
    ],
  },
  {
    title: "Sevkiyat Takvimi",
    description: "Hava durumu ve tatil takvimi ile optimal sevkiyat penceresi",
    icon: Calendar,
    color: "tg-violet",
    features: [
      "Nager.Date ile resmi tatil takvimi",
      "30 günlük iş günü hesaplama",
      "Open-Meteo ile 7 günlük hava tahmini",
      "Sevkiyat penceresi skorlaması (0-100)",
      "Tatil günlerinde sevkiyat uyarısı",
    ],
  },
  {
    title: "Ülke Karşılaştırma",
    description: "2-5 ülkeyi yan yana koyarak veriyle karar verin",
    icon: ArrowRightLeft,
    color: "tg-sky",
    features: [
      "Ekonomik göstergeleri paralel karşılaştırma",
      "Risk skoru ve ticaret hacmi kıyaslaması",
      "Döviz kuru ve volatilite karşılaştırması",
      "Lojistik altyapı değerlendirmesi",
      "Dinamik ülke arama ve ekleme",
    ],
  },
  {
    title: "PDF Raporlar",
    description: "Profesyonel analiz raporlarını PDF olarak indirin",
    icon: FileText,
    color: "tg-emerald",
    features: [
      "Ülke analiz raporu (ekonomi, ticaret, döviz, takvim)",
      "Karşılaştırma raporu",
      "Döviz analiz raporu",
      "Devlet teşviki başvuru uyumlu format",
      "Plan limitlerine göre rapor kotası",
    ],
  },
  {
    title: "İzleme & Uyarılar",
    description: "Hedef ülkelerinizi izleyin, değişikliklerde anında haberdar olun",
    icon: Bell,
    color: "tg-amber",
    features: [
      "Ülke izleme listesi (plan bazlı limit)",
      "Döviz şoku uyarıları",
      "Tatil yaklaşım bildirimleri",
      "Risk skoru değişim uyarıları",
      "Email bildirim desteği (Resend)",
    ],
  },
  {
    title: "Güvenlik & Altyapı",
    description: "Kurumsal düzey güvenlik ve performans",
    icon: Shield,
    color: "tg-rose",
    features: [
      "JWT tabanlı kimlik doğrulama",
      "Google OAuth desteği",
      "Plan bazlı kullanım limitleri",
      "API caching (TTL bazlı)",
      "PostgreSQL + Prisma veritabanı",
      "Docker hazır dağıtım",
    ],
  },
];

const STATS = [
  { label: "Ülke Verisi", value: "190+", icon: Globe },
  { label: "Veri Kaynağı", value: "6", icon: BarChart3 },
  { label: "API Endpoint", value: "25+", icon: Zap },
  { label: "Önbellek Süresi", value: "<1s", icon: Clock },
];

export default function FeaturesPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-16 pt-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.08),transparent_60%)]" />
        <div className="relative mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-medium tracking-tight text-tg-snow lg:text-5xl">
            İhracatçının İhtiyacı Olan Her Şey, Tek Platformda
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-tg-mist">
            6 farklı veri kaynağından beslenen, aksiyon odaklı analiz araçları
            ile ihracat kararlarınızı veriye dayandırın.
          </p>
          <div className="mt-10 flex justify-center gap-3">
            <Button
              asChild
              className="h-12 bg-tg-emerald px-8 text-white hover:bg-tg-emerald/90"
            >
              <Link href="/register">Ücretsiz Deneyin</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-12 border-white/10 px-8 text-tg-cloud"
            >
              <Link href="/#fiyatlandirma">Fiyatları Gör</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-white/[0.06] px-4 py-12">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-6 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <s.icon className="mx-auto mb-2 size-5 text-tg-emerald" />
              <div className="font-serif text-3xl font-bold text-tg-snow">
                {s.value}
              </div>
              <div className="mt-1 text-sm text-tg-mist">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <h2 className="font-serif text-3xl font-medium text-tg-snow">
              Tüm Özellikler
            </h2>
            <p className="mt-4 text-tg-mist">
              Platform üzerinde kullanabileceğiniz araçlar ve analiz yetenekleri
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {FEATURE_CATEGORIES.map((cat) => (
              <div
                key={cat.title}
                className="rounded-xl border border-white/[0.06] bg-tg-slate/50 p-6"
              >
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg bg-${cat.color}/10 p-2.5`}>
                    <cat.icon className={`size-5 text-${cat.color}`} />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-medium text-tg-snow">
                      {cat.title}
                    </h3>
                    <p className="text-sm text-tg-mist">{cat.description}</p>
                  </div>
                </div>
                <ul className="mt-4 space-y-2">
                  {cat.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-sm text-tg-mist/80"
                    >
                      <span className={`mt-1.5 size-1.5 shrink-0 rounded-full bg-${cat.color}/60`} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data Sources */}
      <section className="border-t border-white/[0.06] px-4 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-serif text-2xl font-medium text-tg-snow">
            Güvenilir Veri Kaynakları
          </h2>
          <p className="mt-3 text-tg-mist">
            Tüm veriler uluslararası resmi kaynaklardan alınır
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
            {[
              { name: "World Bank", desc: "Ekonomik göstergeler" },
              { name: "UN Comtrade", desc: "Ticaret verileri" },
              { name: "Frankfurter (ECB)", desc: "Döviz kurları" },
              { name: "Nager.Date", desc: "Tatil takvimi" },
              { name: "Open-Meteo", desc: "Hava durumu" },
              { name: "REST Countries", desc: "Ülke bilgileri" },
            ].map((src) => (
              <div
                key={src.name}
                className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4 text-center"
              >
                <div className="text-sm font-medium text-tg-cloud">
                  {src.name}
                </div>
                <div className="mt-1 text-xs text-tg-mist/60">{src.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20">
        <div className="mx-auto max-w-2xl rounded-2xl border border-tg-emerald/20 bg-tg-emerald/[0.04] px-8 py-12 text-center">
          <h2 className="font-serif text-2xl font-medium text-tg-snow">
            Hemen başlayın — 14 gün ücretsiz
          </h2>
          <p className="mt-3 text-tg-mist">
            Kart bilgisi gerekmez. İstediğiniz zaman iptal edin.
          </p>
          <Button
            asChild
            className="mt-8 h-12 bg-tg-emerald px-10 text-white hover:bg-tg-emerald/90"
          >
            <Link href="/register">Ücretsiz Hesap Oluştur</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

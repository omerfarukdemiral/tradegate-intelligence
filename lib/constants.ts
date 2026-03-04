export const NAV_LINKS = [
  { label: "Özellikler", href: "/ozellikler" },
  { label: "Nasıl Çalışır", href: "/#nasil-calisir" },
  { label: "Fiyatlandırma", href: "/#fiyatlandirma" },
  { label: "İletişim", href: "/iletisim" },
] as const;

export const PRICING_PLANS = [
  {
    name: "Keşif",
    price: { monthly: 1500, annual: 1200 },
    usdEquiv: "~$45",
    target: "Yeni ihracata başlayan KOBİ'ler",
    features: [
      "Sektörel pazar analizi (3 ülke)",
      "Pazar uygunluk skoru",
      "Temel risk skoru + iş takvimi",
      "Döviz trendi (30 gün)",
      "Ülke karşılaştırma (2 ülke)",
      "5 ülke raporu/ay",
    ],
    cta: "Ücretsiz Dene",
    highlighted: false,
  },
  {
    name: "Operasyon",
    price: { monthly: 4500, annual: 3600 },
    usdEquiv: "~$135",
    target: "Aktif ihracatçılar, tedarik yöneticileri",
    features: [
      "Detaylı rekabet analizi",
      "Pazar giriş raporu (PDF)",
      "Sektörel uyarılar & fırsatlar",
      "Sınırsız ülke raporu",
      "Sevkiyat penceresi optimizasyonu",
      "Döviz volatilite uyarıları",
      "İhracat aksiyon kartları",
      "Tedarikçi ülke monitoring (10)",
    ],
    cta: "Ücretsiz Dene",
    highlighted: true,
    badge: "En Popüler",
  },
  {
    name: "Kurumsal",
    price: { monthly: 12000, annual: 9600 },
    usdEquiv: "~$360",
    target: "Lojistik firmalar, ticaret odaları",
    features: [
      "Her şey dahil",
      "Sınırsız pazar raporu",
      "Çoklu HS kodu analizi",
      "50 ülke eş zamanlı izleme",
      "White-label raporlar",
      "Slack/webhook uyarılar",
      "5 kullanıcı koltuğu",
      "Dedicated destek",
    ],
    cta: "İletişime Geç",
    highlighted: false,
  },
] as const;

export const PROBLEMS_SOLUTIONS = [
  {
    problem:
      "Hangi ülkeye, hangi ürünle girmem gerektiğini bilmiyorum",
    solution:
      "Sektörüne özel pazar analizi: Hedef ülke ne kadar ithal ediyor, Türkiye'nin payı kaç, rakipler kim — tek ekranda",
  },
  {
    problem:
      "Sevkiyat zamanlamasını yanlış yapıp gümrükte, tatilde, kur farkında para kaybediyorsun",
    solution:
      "Aksiyon kartı: En iyi sevkiyat penceresi, tatil takvimi, döviz hedge zamanlaması",
  },
  {
    problem: "Almanya dışında nereye açılacağını bilmiyorsun",
    solution:
      "Pazar uygunluk skoru ile ülkeleri sektörüne göre sırala, veriyle karar ver",
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: "Sektörünü Belirle",
    description: "Firma profili oluştur: sektör, HS kodu ve hedef bölgeler",
  },
  {
    step: 2,
    title: "Pazarları Analiz Et",
    description:
      "Sektörüne özel pazar büyüklüğü, rakip analizi ve uygunluk skoru — kişiselleştirilmiş veri",
  },
  {
    step: 3,
    title: "Aksiyona Geç",
    description:
      "Pazar giriş raporu, sevkiyat penceresi, ödeme önerisi — veriyle karar ver",
  },
] as const;

export const FEATURES = [
  {
    title: "Sektörel Pazar Analizi",
    description:
      "Sektörünüze özel pazar büyüklüğü, Türkiye'nin pazar payı ve rakip ülke analizi. HS kodu bazında kişiselleştirilmiş veri.",
    badge: "Pazar",
    accent: "violet" as const,
  },
  {
    title: "Rakip Analizi & Pazar Skoru",
    description:
      "Her ülke için 0-100 pazar uygunluk skoru, top 10 rakip ülke ve Türkiye'nin pozisyonu. Nereye girmeniz gerektiğini veriyle bilin.",
    badge: "Rekabet",
    accent: "sky" as const,
  },
  {
    title: "Döviz Takibi & Uyarılar",
    description:
      "170+ para birimi için gerçek zamanlı kur takibi, volatilite skoru ve hedge zamanlaması önerileri.",
    badge: "Döviz",
    accent: "amber" as const,
  },
  {
    title: "İhracat Aksiyon Kartları",
    description:
      "Sevkiyat penceresi, ödeme yöntemi önerisi, gümrük maliyeti tahmini — tek kartta tüm aksiyonlar.",
    badge: "Aksiyon",
    accent: "emerald" as const,
  },
] as const;

export const TRUST_SOURCES = [
  "World Bank",
  "UN Comtrade",
  "Frankfurter (ECB)",
  "Nager.Date",
  "REST Countries",
] as const;

export const PLAN_KEYS = {
  "Keşif": "kesif",
  "Operasyon": "operasyon",
  "Kurumsal": "kurumsal",
} as const;

export const BILLING_PERIOD_LABELS = {
  monthly: "Aylık",
  annual: "Yıllık",
} as const;

export const FOOTER_LINKS = {
  product: [
    { label: "Özellikler", href: "/ozellikler" },
    { label: "Fiyatlandırma", href: "/#fiyatlandirma" },
    { label: "Nasıl Çalışır", href: "/#nasil-calisir" },
  ],
  company: [
    { label: "Hakkımızda", href: "#" },
    { label: "İletişim", href: "/iletisim" },
    { label: "Blog", href: "#" },
  ],
  legal: [
    { label: "Gizlilik Politikası", href: "#" },
    { label: "Kullanım Koşulları", href: "#" },
  ],
} as const;

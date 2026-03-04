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
      "5 ülke raporu/ay",
      "Temel risk skoru + iş takvimi",
      "Döviz trendi (30 gün)",
      "Ülke karşılaştırma (2 ülke)",
      "Devlet teşvik rapor formatı",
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
      "Sınırsız ülke raporu",
      "Sevkiyat penceresi optimizasyonu",
      "Döviz volatilite uyarıları",
      "Tedarikçi ülke monitoring (10)",
      "Ticaret hacmi verileri",
      "İhracat aksiyon kartları",
      "API erişimi",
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
      "50 ülke eş zamanlı izleme",
      "White-label raporlar",
      "Slack/webhook uyarılar",
      "5 kullanıcı koltuğu",
      "Dedicated destek",
      "İhracatçı birliği entegrasyonu",
    ],
    cta: "İletişime Geç",
    highlighted: false,
  },
] as const;

export const PROBLEMS_SOLUTIONS = [
  {
    problem:
      "Yeni pazara girmek istiyorsun ama risk analizi yaptıracak bütçen yok",
    solution:
      "Anında ülke risk skoru, iş takvimi ve döviz trendi — ₺1.500/ay'dan başlayan fiyatlarla",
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
      "Ülke karşılaştırma: 2-5 ülkeyi yan yana koy, veriyle karar ver",
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    title: "Hedef Ülkeyi Seç",
    description: "190+ ülke arasından ihracat hedefinizi belirleyin",
  },
  {
    step: 2,
    title: "Analizi İncele",
    description:
      "Risk skoru, döviz trendi, iş takvimi, ticaret hacmi — tek ekranda",
  },
  {
    step: 3,
    title: "Aksiyona Geç",
    description:
      "Sevkiyat penceresi, ödeme önerisi, zamanlama — karar ver, hareket et",
  },
] as const;

export const FEATURES = [
  {
    title: "Ülke Karşılaştırma",
    description:
      "2-5 hedef ülkeyi risk, döviz, tatil takvimi ve ticaret hacmi üzerinden karşılaştırın. Veriyle karar verin.",
    badge: "Karşılaştırma",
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
  "Fixer.io",
  "Calendarific",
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

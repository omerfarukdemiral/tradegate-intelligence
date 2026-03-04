import { useState } from "react";

const sections = [
  {
    id: "verdict",
    icon: "⚖️",
    title: "Dürüst Değerlendirme",
    content: null, // custom render
  },
  {
    id: "pivot",
    icon: "🔄",
    title: "Fikir Pivotu: Ne Olmalı?",
    content: null,
  },
  {
    id: "who-pays",
    icon: "💰",
    title: "Kim Neden Para Öder?",
    content: null,
  },
  {
    id: "api-audit",
    icon: "🔌",
    title: "API Gerçekçilik Testi",
    content: null,
  },
  {
    id: "pricing",
    icon: "🏷️",
    title: "Paketler & Fiyatlandırma",
    content: null,
  },
  {
    id: "competitive",
    icon: "🏟️",
    title: "Rekabet Analizi",
    content: null,
  },
  {
    id: "roadmap",
    icon: "🗺️",
    title: "MVP → Scale Yol Haritası",
    content: null,
  },
];

const VerdictSection = () => (
  <div>
    <div style={{
      padding: "24px 28px",
      borderRadius: 14,
      background: "linear-gradient(135deg, #dc262615, #f59e0b10)",
      border: "1px solid #dc262630",
      marginBottom: 24,
    }}>
      <h4 style={{ color: "#f87171", fontSize: 15, margin: "0 0 12px", fontWeight: 700 }}>
        Orijinal GeoRisk Fikrinin Problemi
      </h4>
      <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, lineHeight: 1.8, margin: 0 }}>
        İlk fikir "lokasyon bazlı genel risk skoru" sunuyordu. Ama dürüst olmak gerekirse: <strong style={{color: "#fbbf24"}}>bir kullanıcı bu risk skorunu alıp doğrudan paraya çeviremez.</strong> "Nijerya'nın risk skoru 7.2/10" bilgisi güzel ama bu bilgiyle müşteri ne yapacak? 
        Verisk Maplecroft ve S&P Global bu işi 20+ yıldır yapıyor, 60+ analist çalıştırıyor ve enterprise'a yılda $50K-$500K satıyor. Ücretsiz API'lerle onlarla rekabet etmek gerçekçi değil.
      </p>
    </div>

    <div style={{
      padding: "24px 28px",
      borderRadius: 14,
      background: "linear-gradient(135deg, #22c55e10, #06b6d410)",
      border: "1px solid #22c55e30",
    }}>
      <h4 style={{ color: "#4ade80", fontSize: 15, margin: "0 0 12px", fontWeight: 700 }}>
        Ama Altın Var — Doğru Yeri Kazmak Lazım
      </h4>
      <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14, lineHeight: 1.8, margin: 0 }}>
        Bu API'lerin gerçek gücü "genel risk analizi" değil, <strong style={{color: "#4ade80"}}>spesifik bir iş kararını otomatize etmek</strong>. 
        Kullanıcının "bilgi" değil "aksiyon" satın alması gerekiyor. Fikri "risk raporu satan platform"dan 
        <strong style={{color: "#4ade80"}}> "uluslararası iş kararlarını otomatize eden aksiyon motoru"na</strong> çevirmeliyiz.
      </p>
    </div>
  </div>
);

const PivotSection = () => (
  <div>
    <div style={{
      padding: "28px",
      borderRadius: 16,
      background: "#0c1222",
      border: "1px solid rgba(99, 102, 241, 0.2)",
      marginBottom: 20,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <span style={{ fontSize: 28 }}>🎯</span>
        <div>
          <h4 style={{ color: "#818cf8", fontSize: 13, margin: 0, letterSpacing: "1px", textTransform: "uppercase" }}>Yeni Ürün Konsepti</h4>
          <h3 style={{ color: "#fff", fontSize: 22, margin: "4px 0 0", fontFamily: "Georgia, serif" }}>GeoRisk → TradeGate Intelligence</h3>
        </div>
      </div>
      <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, lineHeight: 1.8, margin: 0 }}>
        Yeni pazar girişi, tedarikçi seçimi veya uluslararası satış yapan KOBİ'ler ve e-ticaret firmaları için 
        <strong style={{color:"#c7d2fe"}}> "Bu ülkeyle/bölgeyle iş yapmalı mıyım?"</strong> sorusunu yanıtlayan aksiyon odaklı platform.
        Skor değil, karar veriyor. Rapor değil, checklist üretiyor. Bilgi değil, para kazandırıyor/kaybettirmiyor.
      </p>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      {[
        {
          emoji: "❌",
          label: "ESKİ: Risk Raporu",
          desc: "Nijerya risk skoru: 7.2/10, döviz volatilitesi yüksek, hava koşulları olumsuz...",
          color: "#f87171"
        },
        {
          emoji: "✅",
          label: "YENİ: Aksiyon Motoru",
          desc: "Nijerya'ya ihracat: Ödeme → LC önerisi, Lojistik → Lagos limanı 12 gün, Maliyet → $2.4K gümrük, Risk → orta-yüksek, döviz hedge önerisi",
          color: "#4ade80"
        },
        {
          emoji: "❌",
          label: "ESKİ: Genel Bilgi",
          desc: "Brezilya'da enflasyon %4.5, tatiller şu günler, hava 28°C...",
          color: "#f87171"
        },
        {
          emoji: "✅",
          label: "YENİ: Zamanlama Optimizasyonu",
          desc: "Brezilya'ya sevkiyat: Karnaval dönemi KAÇIN (12-17 Şubat), en uygun pencere: Mart 5-20, döviz trendi lehte, şimdi sipariş verin",
          color: "#4ade80"
        },
      ].map((item, i) => (
        <div key={i} style={{
          padding: "18px 20px",
          borderRadius: 12,
          background: `${item.color}08`,
          border: `1px solid ${item.color}20`,
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: item.color, marginBottom: 8, letterSpacing: "0.5px" }}>
            {item.emoji} {item.label}
          </div>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, margin: 0 }}>{item.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

const WhoPaySection = () => {
  const personas = [
    {
      title: "E-Ticaret İhracatçısı",
      pain: "Yeni ülkelere açılmak istiyor ama gümrük, döviz riski, lojistik maliyeti bilinmiyor",
      value: "Yanlış ülke seçimi = $10K-50K kayıp. Platform doğru ülkeyi gösterirse tek bir kararla yatırımını geri kazanır",
      price: "$99-199/ay",
      size: "Türkiye'de 50K+, global 2M+ ihracatçı KOBİ",
      canMonetize: true,
    },
    {
      title: "Tedarik Zinciri Yöneticisi",
      pain: "Alternatif tedarikçi ülke arıyor, mevcut tedarikçi ülke riski artıyor",
      value: "Tedarik kesintisi = üretim durması = günlük $5K-100K kayıp. Erken uyarı bir kesinti önlerse aylık ücret kendini 100x geri öder",
      price: "$199-399/ay",
      size: "Global 500K+ üretim firması",
      canMonetize: true,
    },
    {
      title: "Freight Forwarder / Lojistikçi",
      pain: "Müşteriye teklif verirken varış ülkesi riskleri, tatiller, hava durumu gecikme ihtimalleri bilinmiyor",
      value: "Daha doğru fiyatlama = margin koruması. Hava/tatil kaynaklı gecikmeler önceden bilinirse müşteri memnuniyeti artar",
      price: "$149-299/ay",
      size: "Global 100K+ freight forwarder",
      canMonetize: true,
    },
    {
      title: "Yatırımcı / VC / PE Fonu",
      pain: "Emerging market yatırım kararları",
      value: "Zaten S&P, Maplecroft, Bloomberg kullanıyor. Ücretsiz API'lerle rekabet edemeyiz",
      price: "—",
      size: "—",
      canMonetize: false,
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {personas.map((p, i) => (
        <div key={i} style={{
          padding: "22px 26px",
          borderRadius: 14,
          background: p.canMonetize ? "#0a1a0f" : "#1a0a0a",
          border: `1px solid ${p.canMonetize ? "#22c55e20" : "#ef444420"}`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h4 style={{ color: "#fff", fontSize: 16, margin: 0 }}>{p.title}</h4>
            <span style={{
              padding: "4px 12px",
              borderRadius: 20,
              fontSize: 11,
              fontWeight: 700,
              background: p.canMonetize ? "#22c55e20" : "#ef444420",
              color: p.canMonetize ? "#4ade80" : "#f87171",
            }}>
              {p.canMonetize ? "PARA ÖDEYEBİLİR ✓" : "PARA ÖDEMEZ ✗"}
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: p.canMonetize ? "1fr 1fr 1fr" : "1fr", gap: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Acı Noktası</div>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: 1.6 }}>{p.pain}</p>
            </div>
            {p.canMonetize && (
              <>
                <div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Değer = Para</div>
                  <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: 1.6 }}>{p.value}</p>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>Ödeme Kapasitesi</div>
                  <p style={{ fontSize: 13, color: "#4ade80", margin: 0, fontWeight: 600 }}>{p.price}</p>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", margin: "4px 0 0" }}>{p.size}</p>
                </div>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

const ApiAuditSection = () => {
  const apis = [
    {
      name: "Weatherstack",
      verdict: "YETERLI",
      color: "#4ade80",
      what: "Gerçek zamanlı + tarihi hava durumu (2008'den beri), 14 gün forecast",
      use: "Sevkiyat penceresi optimizasyonu, açık hava operasyonları risk uyarısı, tarımsal ihracat zamanlama",
      limit: "Free: 100 req/ay, Pro: $10/ay 50K req — yeterli",
      real: true,
    },
    {
      name: "Fixer / Exchange Rates",
      verdict: "YETERLI",
      color: "#4ade80",
      what: "170+ para birimi, gerçek zamanlı + tarihi döviz kurları",
      use: "Döviz volatilite skoru, hedge zamanı önerisi, maliyet hesaplama, trend analizi",
      limit: "Free: 100 req/ay, Paid: $10/ay 10K req — üretim için ucuz",
      real: true,
    },
    {
      name: "REST Countries",
      verdict: "YETERLI",
      color: "#4ade80",
      what: "Ülke bilgileri: dil, para birimi, bölge, nüfus, sınır ülkeler, saat dilimi",
      use: "Ülke profili kartları, iş ortamı temel bilgisi, saat dilimi uyumu (operasyonel)",
      limit: "Tamamen ücretsiz, sınırsız — mükemmel",
      real: true,
    },
    {
      name: "Calendarific",
      verdict: "KRİTİK DEĞER",
      color: "#38bdf8",
      what: "190+ ülke, resmi/dini/yerel tatiller, gözlemlenen günler",
      use: "İŞ YAPILABILIR GÜN HESABI — Bu tek başına para eder. Tedarikçi tatil takvimi, sevkiyat planlaması, ödeme vade hesabı",
      limit: "Free: 1K req/ay, Paid: $16/ay — çok ucuz, çok değerli",
      real: true,
    },
    {
      name: "Aviationstack",
      verdict: "SINIRLI",
      color: "#fbbf24",
      what: "Uçuş takibi, havalimanı verileri, havayolu bilgileri",
      use: "Kargo uçuş müsaitliği, havayolu hub bağlantı skoru",
      limit: "Free: 100 req/ay — çok az. Paid: $50/ay. Gerçek kargo API değil, yolcu uçuşlarına odaklı",
      real: false,
    },
    {
      name: "News API (newsapi.org / GNews)",
      verdict: "YETERLI",
      color: "#4ade80",
      what: "Haber arama, ülke/konu filtresi, son 1 ay",
      use: "Ülke haber sentiment analizi, kriz/grev/doğal afet erken uyarı, AI ile otomatik risk sinyali",
      limit: "Free: 100 req/gün — MVP için OK. Paid: $450/ay — üretim için gerekli olabilir",
      real: true,
    },
    {
      name: "IPstack / Geocoding",
      verdict: "GEREKSİZ",
      color: "#ef4444",
      what: "IP → lokasyon çevirme",
      use: "Kullanıcı lokasyonu tespit — bu ürün için gereksiz. Kullanıcı zaten hedef ülkesini kendisi giriyor",
      limit: "Kaldırılmalı — gereksiz maliyet",
      real: false,
    },
    {
      name: "AbuseIPDB / URLScan",
      verdict: "MARJİNAL",
      color: "#fbbf24",
      what: "IP/URL güvenlik değerlendirmesi",
      use: "Tedarikçi web sitesi güvenlik skoru — nice-to-have ama core değer değil",
      limit: "MVP'den çıkarılabilir, v2'de eklenebilir",
      real: false,
    },
    {
      name: "Marketstack",
      verdict: "YETERLI",
      color: "#4ade80",
      what: "30+ borsa, gerçek zamanlı ve tarihi hisse fiyatları",
      use: "Hedef ülke borsa performansı = ekonomik sağlık indikatörü, sektörel trend",
      limit: "Free: 100 req/ay, Paid: $10/ay — ucuz ve faydalı",
      real: true,
    },
    {
      name: "🆕 Open Exchange Rates",
      verdict: "ALTERNATİF EKLE",
      color: "#a78bfa",
      what: "Fixer alternatifi, daha esnek free tier",
      use: "Fixer yedeği + cross-rate hesaplama",
      limit: "Free: 1K req/ay",
      real: true,
    },
    {
      name: "🆕 World Bank API",
      verdict: "MUTLAKA EKLE",
      color: "#a78bfa",
      what: "GDP, enflasyon, ticaret dengesi, iş yapma kolaylığı, lojistik performans endeksi",
      use: "İş yapılabilirlik skoru + ekonomik sağlık kartı. Tamamen ücretsiz ve çok zengin",
      limit: "Ücretsiz, sınırsız — bu API olmazsa olmaz",
      real: true,
    },
    {
      name: "🆕 UN Comtrade",
      verdict: "MUTLAKA EKLE",
      color: "#a78bfa",
      what: "Ülkeler arası ticaret verileri, ürün bazlı ithalat/ihracat hacimleri",
      use: "Hedef pazarın gerçek ticaret hacmi = talep kanıtı. Hangi ürün hangi ülkeye ne kadar gidiyor?",
      limit: "Ücretsiz, kayıt gerekli",
      real: true,
    },
  ];

  return (
    <div>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 10,
        marginBottom: 20,
        textAlign: "center",
      }}>
        {[
          { label: "Kullanılabilir", count: apis.filter(a => a.verdict === "YETERLI" || a.verdict === "KRİTİK DEĞER").length, color: "#4ade80" },
          { label: "Eklenecek", count: apis.filter(a => a.verdict === "MUTLAKA EKLE" || a.verdict === "ALTERNATİF EKLE").length, color: "#a78bfa" },
          { label: "Sınırlı/Marjinal", count: apis.filter(a => a.verdict === "SINIRLI" || a.verdict === "MARJİNAL").length, color: "#fbbf24" },
          { label: "Gereksiz", count: apis.filter(a => a.verdict === "GEREKSİZ").length, color: "#ef4444" },
        ].map((s) => (
          <div key={s.label} style={{ padding: "12px", borderRadius: 10, background: `${s.color}10`, border: `1px solid ${s.color}20` }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.count}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {apis.map((api, i) => (
          <details key={i} style={{
            borderRadius: 10,
            background: `${api.color}05`,
            border: `1px solid ${api.color}15`,
            overflow: "hidden",
          }}>
            <summary style={{
              padding: "14px 20px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 14,
              color: "#fff",
              listStyle: "none",
            }}>
              <span style={{
                padding: "3px 10px",
                borderRadius: 6,
                fontSize: 10,
                fontWeight: 700,
                background: `${api.color}20`,
                color: api.color,
                whiteSpace: "nowrap",
              }}>
                {api.verdict}
              </span>
              <span style={{ fontWeight: 600 }}>{api.name}</span>
            </summary>
            <div style={{ padding: "0 20px 16px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 4, textTransform: "uppercase" }}>Ne Sunuyor?</div>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0, lineHeight: 1.6 }}>{api.what}</p>
              </div>
              <div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 4, textTransform: "uppercase" }}>Üründeki Rolü</div>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0, lineHeight: 1.6 }}>{api.use}</p>
              </div>
              <div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", marginBottom: 4, textTransform: "uppercase" }}>Limit & Maliyet</div>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0, lineHeight: 1.6 }}>{api.limit}</p>
              </div>
            </div>
          </details>
        ))}
      </div>

      <div style={{
        marginTop: 20,
        padding: "18px 22px",
        borderRadius: 12,
        background: "#0a1628",
        border: "1px solid rgba(99,102,241,0.2)",
      }}>
        <h4 style={{ color: "#818cf8", fontSize: 13, margin: "0 0 8px" }}>API Maliyet Tahmini (Üretim)</h4>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", margin: 0, lineHeight: 1.8 }}>
          Weatherstack Pro ($10) + Fixer Basic ($10) + Calendarific ($16) + Marketstack ($10) + News API ($50 starter) + World Bank (free) + UN Comtrade (free) + REST Countries (free) = <strong style={{color: "#4ade80"}}>~$96/ay toplam API maliyeti</strong>. 
          100 aktif müşteri ile bile aylık $9.900+ gelir, %90+ brüt margin. Bu iş modeli çalışır.
        </p>
      </div>
    </div>
  );
};

const PricingSection = () => {
  const plans = [
    {
      name: "Keşif",
      price: "$49",
      period: "/ay",
      target: "Yeni ihracata başlayan KOBİ'ler",
      color: "#38bdf8",
      features: [
        "Ayda 5 ülke raporu",
        "Temel risk skoru + iş takvimi",
        "Döviz kuru trendi (30 gün)",
        "Ülke karşılaştırma (2 ülke)",
        "Email ile haftalık özet",
      ],
      value: "Bir danışmana tek seferlik $500-2000 ödeme yerine sürekli güncel veri",
    },
    {
      name: "Operasyon",
      price: "$149",
      period: "/ay",
      target: "Aktif ihracatçılar, tedarikçi yöneticileri",
      color: "#a78bfa",
      highlight: true,
      features: [
        "Sınırsız ülke raporu",
        "Sevkiyat penceresi optimizasyonu",
        "Döviz volatilite uyarıları",
        "Tedarikçi ülke risk monitörü (10 ülke)",
        "Tatil + iş günü hesaplayıcı",
        "Haber bazlı kriz uyarıları",
        "Ticaret hacmi verileri (UN Comtrade)",
        "API erişimi (kendi sistemine entegrasyon)",
      ],
      value: "Tek bir yanlış döviz kararı veya kötü zamanlama $5K-20K kayba yol açar",
    },
    {
      name: "Kurumsal",
      price: "$399",
      period: "/ay",
      target: "Lojistik firmaları, trading şirketleri, çok uluslu KOBİ'ler",
      color: "#f59e0b",
      features: [
        "Operasyon planındaki her şey",
        "50 ülke eş zamanlı izleme",
        "Özel risk modeli (sektöre göre ağırlıklandırma)",
        "Slack/Teams/webhook entegrasyonu",
        "White-label raporlar (müşterine kendi markanla sun)",
        "Dedicated destek",
        "Çoklu kullanıcı (5 koltuk)",
      ],
      value: "Lojistik firma müşterilerine bu raporları re-sell edebilir — maliyet değil gelir kalemi olur",
    },
  ];

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {plans.map((plan) => (
          <div key={plan.name} style={{
            padding: "28px 24px",
            borderRadius: 16,
            background: plan.highlight ? `${plan.color}08` : "#0a0a12",
            border: `1px solid ${plan.color}${plan.highlight ? "40" : "15"}`,
            position: "relative",
          }}>
            {plan.highlight && (
              <div style={{
                position: "absolute",
                top: -10,
                left: "50%",
                transform: "translateX(-50%)",
                padding: "4px 14px",
                borderRadius: 20,
                background: plan.color,
                color: "#000",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.5px",
              }}>EN POPÜLER</div>
            )}
            <h3 style={{ color: plan.color, fontSize: 14, margin: "0 0 4px", letterSpacing: "1px", textTransform: "uppercase" }}>{plan.name}</h3>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4, margin: "8px 0 4px" }}>
              <span style={{ fontSize: 36, fontWeight: 700, color: "#fff", fontFamily: "Georgia, serif" }}>{plan.price}</span>
              <span style={{ fontSize: 14, color: "rgba(255,255,255,0.4)" }}>{plan.period}</span>
            </div>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", margin: "0 0 20px" }}>{plan.target}</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
              {plan.features.map((f, i) => (
                <div key={i} style={{ display: "flex", gap: 8, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
                  <span style={{ color: plan.color, flexShrink: 0 }}>→</span>
                  <span>{f}</span>
                </div>
              ))}
            </div>

            <div style={{
              padding: "12px 14px",
              borderRadius: 8,
              background: `${plan.color}10`,
              border: `1px dashed ${plan.color}30`,
            }}>
              <div style={{ fontSize: 10, color: plan.color, fontWeight: 600, marginBottom: 4 }}>NEDEN PARA EDER?</div>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0, lineHeight: 1.6 }}>{plan.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: 20,
        padding: "18px 22px",
        borderRadius: 12,
        background: "#1a0f0a",
        border: "1px solid #f59e0b20",
      }}>
        <h4 style={{ color: "#fbbf24", fontSize: 13, margin: "0 0 8px" }}>Ek Gelir: Per-Report Satış</h4>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", margin: 0, lineHeight: 1.8 }}>
          Abonelik istemeyenler için tek seferlik rapor: <strong style={{color:"#fbbf24"}}>$29/rapor</strong> (Detaylı Ülke İş Yapılabilirlik Raporu). 
          Bu, freemium funnel'ı besler: raporu alan kişi daha fazla ülke incelemek istediğinde abone olur. 
          Ayrıca Kurumsal plan kullanan lojistik firmaları <strong style={{color:"#fbbf24"}}>white-label raporları kendi müşterilerine satabilir</strong> — bu onlar için ürünü maliyet değil gelir kalemi yapar.
        </p>
      </div>
    </div>
  );
};

const CompetitiveSection = () => {
  const competitors = [
    { name: "Verisk Maplecroft", price: "$30K-500K/yıl", target: "Fortune 500, büyük fonlar", weakness: "KOBİ'lere satmıyor, self-servis yok, aksiyon önerisi yok" },
    { name: "S&P Global", price: "$50K+/yıl", target: "Bankalar, sigorta, büyük yatırımcılar", weakness: "Sadece finansal risk, operasyonel rehberlik yok" },
    { name: "Eurasia Group", price: "$20K+/yıl", target: "Kurumsal strateji ekipleri", weakness: "Danışmanlık modeli, ölçeklenmiyor, KOBİ'ye uygun değil" },
    { name: "Trading Economics", price: "$400-1800/yıl", target: "Ekonomistler, araştırmacılar", weakness: "Veri portalı, aksiyon motoru değil, ham veri satıyor" },
    { name: "Coface / Euler Hermes", price: "Kredi sigortası entegre", target: "İhracatçılar", weakness: "Sadece ödeme riski, holistic değil, slow raporlama" },
  ];

  return (
    <div>
      <div style={{
        padding: "20px 24px",
        borderRadius: 14,
        background: "#0f172a",
        border: "1px solid rgba(56, 189, 248, 0.15)",
        marginBottom: 16,
      }}>
        <h4 style={{ color: "#38bdf8", fontSize: 14, margin: "0 0 10px" }}>Neden Alan Boş?</h4>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: 1.8 }}>
          Enterprise oyuncular KOBİ'ye inmek istemiyor (düşük ARPU, yüksek churn). 
          Trading Economics gibi veri portalleri aksiyon üretmiyor. 
          Coface/Euler Hermes sadece kredi riski görüyor. 
          <strong style={{color:"#38bdf8"}}> $49-399/ay segmentinde, self-servis, aksiyon odaklı uluslararası ticaret risk platformu YOK.</strong>
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {competitors.map((c, i) => (
          <div key={i} style={{
            display: "grid",
            gridTemplateColumns: "180px 120px 1fr 1fr",
            gap: 16,
            padding: "14px 20px",
            borderRadius: 10,
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.05)",
            alignItems: "center",
          }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.8)" }}>{c.name}</span>
            <span style={{ fontSize: 13, color: "#f87171", fontWeight: 600 }}>{c.price}</span>
            <span style={{ fontSize: 12, color: "rgba(255,255,255,0.5)" }}>{c.target}</span>
            <span style={{ fontSize: 12, color: "#fbbf24" }}>{c.weakness}</span>
          </div>
        ))}
        <div style={{
          display: "grid",
          gridTemplateColumns: "180px 120px 1fr 1fr",
          gap: 16,
          padding: "14px 20px",
          borderRadius: 10,
          background: "#22c55e08",
          border: "1px solid #22c55e30",
          alignItems: "center",
        }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#4ade80" }}>TradeGate (BİZ)</span>
          <span style={{ fontSize: 13, color: "#4ade80", fontWeight: 600 }}>$49-399/ay</span>
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>İhracatçı KOBİ'ler, lojistik firmalar, tedarikçi yöneticileri</span>
          <span style={{ fontSize: 12, color: "#4ade80" }}>Self-servis, aksiyon odaklı, anında sonuç</span>
        </div>
      </div>
    </div>
  );
};

const RoadmapSection = () => {
  const phases = [
    {
      phase: "Hafta 1-4",
      title: "MVP: Ülke Karşılaştırma Aracı",
      color: "#38bdf8",
      items: [
        "REST Countries + World Bank API → ülke profil kartı",
        "Fixer → döviz trendi grafiği (30-90 gün)",
        "Calendarific → iş günü hesaplayıcı",
        "Basit 1-sayfa web app, 3-5 ülke karşılaştırma",
        "Waitlist toplama, LinkedIn'de ihracatçı gruplarına paylaşım",
      ],
      cost: "API maliyeti: $0 (free tier'lar yeterli)",
      kpi: "100 waitlist kaydı",
    },
    {
      phase: "Hafta 5-8",
      title: "Beta: Aksiyon Motoru",
      color: "#a78bfa",
      items: [
        "News API + basit sentiment analizi → ülke risk sinyali",
        "UN Comtrade → ticaret hacmi verileri ekleme",
        "Weatherstack → sevkiyat penceresi önerisi",
        "PDF rapor çıktısı (ilk ücretli özellik: $29/rapor)",
        "10-20 beta kullanıcı ile feedback döngüsü",
      ],
      cost: "API maliyeti: ~$30/ay",
      kpi: "20 beta kullanıcı, 5 ücretli rapor satışı",
    },
    {
      phase: "Ay 3-6",
      title: "v1.0: Abonelik Lansmanı",
      color: "#f59e0b",
      items: [
        "Dashboard UI, ülke izleme paneli",
        "Döviz uyarıları (email/webhook)",
        "Tedarikçi ülke monitoring",
        "Stripe entegrasyonu, 3 plan lansmanı",
        "İhracatçı birlikleri ile partnership",
      ],
      cost: "API maliyeti: ~$96/ay",
      kpi: "50 ücretli abone → $7K+ MRR",
    },
    {
      phase: "Ay 6-12",
      title: "Büyüme: Platform",
      color: "#22c55e",
      items: [
        "White-label rapor özelliği (Kurumsal plan)",
        "API → müşterilerin kendi sistemlerine entegrasyon",
        "Sektörel özelleştirme (tarım, tekstil, elektronik)",
        "Marketstack → sektörel ekonomik sağlık",
        "Çoklu dil desteği (EN, TR, ES, AR)",
      ],
      cost: "API maliyeti: ~$200/ay",
      kpi: "200+ abone → $25K+ MRR",
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {phases.map((p, i) => (
        <div key={i} style={{
          padding: "24px 28px",
          borderRadius: 14,
          background: `${p.color}06`,
          border: `1px solid ${p.color}20`,
          position: "relative",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
            <div>
              <span style={{
                display: "inline-block",
                padding: "3px 10px",
                borderRadius: 6,
                background: `${p.color}20`,
                color: p.color,
                fontSize: 11,
                fontWeight: 700,
                marginBottom: 6,
              }}>{p.phase}</span>
              <h4 style={{ color: "#fff", fontSize: 17, margin: 0 }}>{p.title}</h4>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>API Maliyeti</div>
              <div style={{ fontSize: 13, color: p.color, fontWeight: 600 }}>{p.cost}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            {p.items.map((item, j) => (
              <div key={j} style={{
                padding: "6px 14px",
                borderRadius: 8,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.06)",
                fontSize: 12,
                color: "rgba(255,255,255,0.65)",
              }}>
                {item}
              </div>
            ))}
          </div>
          <div style={{
            padding: "8px 14px",
            borderRadius: 8,
            background: `${p.color}10`,
            display: "inline-block",
          }}>
            <span style={{ fontSize: 11, color: p.color, fontWeight: 600 }}>KPI: {p.kpi}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

const sectionRenderers = {
  verdict: VerdictSection,
  pivot: PivotSection,
  "who-pays": WhoPaySection,
  "api-audit": ApiAuditSection,
  pricing: PricingSection,
  competitive: CompetitiveSection,
  roadmap: RoadmapSection,
};

export default function GeoRiskAnalysis() {
  const [activeSection, setActiveSection] = useState("verdict");

  const Renderer = sectionRenderers[activeSection];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#06060B",
      color: "#fff",
      fontFamily: "'Segoe UI', -apple-system, sans-serif",
    }}>
      <style>{`
        * { box-sizing: border-box; }
        details > summary { list-style: none; }
        details > summary::-webkit-details-marker { display: none; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "48px 32px 32px", maxWidth: 960, margin: "0 auto" }}>
        <div style={{
          display: "inline-block",
          padding: "5px 14px",
          borderRadius: 20,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.08)",
          fontSize: 11,
          color: "rgba(255,255,255,0.4)",
          letterSpacing: "1px",
          textTransform: "uppercase",
          marginBottom: 20,
        }}>
          Ürün Fizibilite Analizi
        </div>
        <h1 style={{
          fontFamily: "Georgia, serif",
          fontSize: 36,
          fontWeight: 700,
          lineHeight: 1.2,
          margin: "0 0 8px",
          color: "#fff",
        }}>
          GeoRisk → TradeGate Intelligence
        </h1>
        <p style={{ fontSize: 15, color: "rgba(255,255,255,0.4)", margin: 0 }}>
          Dürüst analiz: API'ler yeter mi? Kullanıcı para öder mi? Fikir hayata geçer mi?
        </p>
      </div>

      {/* Navigation */}
      <div style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: "0 32px",
        display: "flex",
        gap: 6,
        flexWrap: "wrap",
        marginBottom: 32,
      }}>
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            style={{
              padding: "10px 18px",
              borderRadius: 10,
              border: `1px solid ${activeSection === s.id ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.06)"}`,
              background: activeSection === s.id ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.02)",
              color: activeSection === s.id ? "#fff" : "rgba(255,255,255,0.45)",
              fontSize: 13,
              fontWeight: activeSection === s.id ? 600 : 400,
              cursor: "pointer",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontFamily: "inherit",
            }}
          >
            <span>{s.icon}</span>
            {s.title}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: "0 32px 80px",
      }}>
        {Renderer && <Renderer />}
      </div>
    </div>
  );
}

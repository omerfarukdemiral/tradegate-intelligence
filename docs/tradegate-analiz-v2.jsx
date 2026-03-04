import { useState } from "react";

const sections = [
  { id: "maplecroft", icon: "🔍", title: "Maplecroft Karşılaştırma" },
  { id: "turkey-strategy", icon: "🇹🇷", title: "Türkiye vs Global Strateji" },
  { id: "pivot", icon: "🔄", title: "Fikir Pivotu" },
  { id: "who-pays", icon: "💰", title: "Kim Neden Öder?" },
  { id: "api-audit", icon: "🔌", title: "API Gerçekçilik Testi" },
  { id: "pricing", icon: "🏷️", title: "Paketler & Fiyatlar" },
  { id: "missing", icon: "🧩", title: "Eksik Kalan Analizler" },
  { id: "roadmap", icon: "🗺️", title: "MVP Yol Haritası" },
];

// ========== SECTION COMPONENTS ==========

const MaplecroftSection = () => (
  <div>
    <div style={cardStyle("#dc2626", "08")}>
      <h4 style={{ ...labelStyle, color: "#f87171" }}>Evet, Maplecroft Benzer Bir Şey Yapıyor — Ama Hayır, Rakip Değil</h4>
      <p style={paraStyle}>
        Maplecroft'u inceledim. 190+ risk endeksi, 198 ülke, 60+ analist, 20 yıllık veri geçmişi var. 
        Ama şu kritik farkları görmek lazım:
      </p>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 16 }}>
      {[
        {
          title: "Maplecroft Ne Yapıyor?",
          color: "#ef4444",
          items: [
            "190+ risk endeksi ile ülke skorlama (0-10 arası)",
            "Müşteri: Fortune 500, büyük bankalar, sigorta dev'leri",
            "Fiyat: $30K-500K/yıl — demo bile ancak randevuyla",
            "Çıktı: HAM VERİ + SKOR — \"Nijerya siyasi risk: 7.8\"",
            "60+ analist + ML + 20 yıllık proprietary veri",
            "Self-servis yok — her şey sales call + custom paket",
            "Hedef: ESG compliance, yatırımcı due diligence"
          ]
        },
        {
          title: "TradeGate Ne Yapacak?",
          color: "#22c55e",
          items: [
            "Spesifik iş sorusu yanıtlama: \"Bu ülkeye ihracat yapmalı mıyım?\"",
            "Müşteri: Türk KOBİ ihracatçılar (180K+ firma)",
            "Fiyat: $49-399/ay — anında kayıt ol, hemen kullan",
            "Çıktı: AKSİYON — \"Mart 5-20'de sevkiyat yap, LC kullan\"",
            "Public API'ler + basit AI sentiment = düşük maliyet",
            "Full self-servis + Türkçe + TR ihracat ekosistemine entegre",
            "Hedef: Günlük ihracat operasyonu kararları"
          ]
        }
      ].map((col) => (
        <div key={col.title} style={cardStyle(col.color, "08")}>
          <h4 style={{ ...labelStyle, color: col.color, marginBottom: 14 }}>{col.title}</h4>
          {col.items.map((item, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <span style={{ color: col.color, flexShrink: 0, fontSize: 12 }}>→</span>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6 }}>{item}</span>
            </div>
          ))}
        </div>
      ))}
    </div>

    <div style={{ ...cardStyle("#818cf8", "10"), marginTop: 16 }}>
      <h4 style={{ ...labelStyle, color: "#818cf8" }}>Sonuç: Farklı Oyun, Farklı Saha</h4>
      <p style={paraStyle}>
        Maplecroft ile rekabet etmiyoruz — farklı müşteriyi, farklı formatta, farklı fiyatla hedefliyoruz.
        Maplecroft bir araştırma kütüphanesi, biz bir GPS navigasyonu yapıyoruz. Biri veri satıyor, biz karar satıyoruz. 
        Maplecroft'un müşterisi bizim ürüne bakıp "çok basit" der, bizim müşterimiz Maplecroft'a bakıp "bana ne bundan, ben sadece Almanya'ya sevkiyat tarihimi bilmek istiyorum" der.
      </p>
    </div>
  </div>
);

const TurkeyStrategySection = () => (
  <div>
    <div style={cardStyle("#f59e0b", "10")}>
      <h4 style={{ ...labelStyle, color: "#fbbf24" }}>Neden Türkiye-First Stratejisi DOĞRU Hamle?</h4>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginTop: 16 }}>
        {[
          { stat: "180,396", label: "İhracatçı firma (2024)", sub: "Her yıl artıyor" },
          { stat: "$262B", label: "Toplam ihracat (2024)", sub: "Rekor — 4. yıl üst üste" },
          { stat: "3.7M", label: "KOBİ sayısı", sub: "Ekonominin %99.7'si" },
        ].map((s) => (
          <div key={s.label} style={{ textAlign: "center", padding: 16, borderRadius: 10, background: "rgba(255,255,255,0.03)" }}>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#fbbf24", fontFamily: "Georgia, serif" }}>{s.stat}</div>
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>{s.label}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>{s.sub}</div>
          </div>
        ))}
      </div>
    </div>

    <div style={{ ...cardStyle("#22c55e", "08"), marginTop: 16 }}>
      <h4 style={{ ...labelStyle, color: "#4ade80" }}>Strateji: Türkiye Lansmanı → Bölgesel → Global</h4>
      
      <div style={{ marginTop: 14 }}>
        <h5 style={{ color: "#4ade80", fontSize: 14, margin: "0 0 8px" }}>Faz 1: Türkiye (Ay 1-6)</h5>
        <p style={paraStyle}>
          Türkiye'nin top 25 ihracat destinasyonuna odaklan. Almanya, ABD, İngiltere, Irak, İtalya, Fransa, İspanya, Hollanda, 
          BAE, Suudi Arabistan, Mısır, Bulgaristan, Yunanistan, Romanya, Polonya. Bu 15 ülke-pair Türk ihracatının %70+'ını kapsar.
          Ürün Türkçe, TL fiyatlama da var, ihracatçı birlikleri + KOSGEB + TİM ile partnership. Devlet e-ihracat teşvikleri kapsamında
          "pazar araştırma raporu desteği" var — müşterilerin aldığı raporları devlet %50-70 destekliyor.
        </p>

        <h5 style={{ color: "#38bdf8", fontSize: 14, margin: "16px 0 8px" }}>Faz 2: MENA + Balkanlar + Türki Cumhuriyetler (Ay 6-12)</h5>
        <p style={paraStyle}>
          Türkiye'nin doğal ticaret koridorları. Irak, BAE, S.Arabistan, Mısır zaten top 10 ihracat partneri. 
          Azerbaycan, Özbekistan, Kazakistan yükselen pazarlar. Balkanlar (Romanya, Bulgaristan, Sırbistan) yakın ve büyüyen.
          İngilizce + Arapça eklenmesi yeterli.
        </p>

        <h5 style={{ color: "#a78bfa", fontSize: 14, margin: "16px 0 8px" }}>Faz 3: Global SME (Ay 12+)</h5>
        <p style={paraStyle}>
          Türkiye'de kanıtlanmış model ile Hindistan, Brezilya, Güneydoğu Asya KOBİ'lerine genişleme. 
          Bu pazarlarda da aynı problem var: KOBİ ihracatçılar Maplecroft gibi enterprise araçlara erişemiyor.
        </p>
      </div>
    </div>

    <div style={{ ...cardStyle("#ef4444", "08"), marginTop: 16 }}>
      <h4 style={{ ...labelStyle, color: "#f87171" }}>Neden Global Başlama YANLIŞ Olurdu?</h4>
      <p style={paraStyle}>
        Global lansman = İngilizce + döviz fiyatlama + generic messaging. Bu durumda ne Türk ihracatçıyı yakalar ne de 
        Amerikan KOBİ'yi. Türkiye'de TIM (Türkiye İhracatçılar Meclisi) networküne girersen 180K firmaya erişirsin. 
        Global'de aynı erişim için $100K+ marketing bütçesi lazım. Ayrıca Türk devleti e-ihracat teşvikleri veriyor —
        raporlarımız bu teşvikler kapsamında müşteriye %50-70 geri dönebilir. Bu, global'de olmayan bir avantaj.
      </p>
    </div>

    <div style={{ ...cardStyle("#06b6d4", "08"), marginTop: 16 }}>
      <h4 style={{ ...labelStyle, color: "#22d3ee" }}>Odak Ülke Haritası (Türkiye İhracat Destinasyonları)</h4>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginTop: 12 }}>
        {[
          { flag: "🇩🇪", name: "Almanya", vol: "$20.4B" },
          { flag: "🇺🇸", name: "ABD", vol: "$16.1B" },
          { flag: "🇬🇧", name: "İngiltere", vol: "$15.2B" },
          { flag: "🇮🇶", name: "Irak", vol: "$13.7B" },
          { flag: "🇮🇹", name: "İtalya", vol: "$12.9B" },
          { flag: "🇫🇷", name: "Fransa", vol: "$9.5B" },
          { flag: "🇪🇸", name: "İspanya", vol: "$8.2B" },
          { flag: "🇳🇱", name: "Hollanda", vol: "$7.8B" },
          { flag: "🇦🇪", name: "BAE", vol: "$6.1B" },
          { flag: "🇸🇦", name: "S.Arabistan", vol: "$5.8B" },
          { flag: "🇪🇬", name: "Mısır", vol: "$4.9B" },
          { flag: "🇧🇬", name: "Bulgaristan", vol: "$4.5B" },
          { flag: "🇷🇴", name: "Romanya", vol: "$4.2B" },
          { flag: "🇬🇷", name: "Yunanistan", vol: "$3.8B" },
          { flag: "🇵🇱", name: "Polonya", vol: "$3.5B" },
        ].map((c) => (
          <div key={c.name} style={{ padding: "10px 6px", borderRadius: 8, background: "rgba(255,255,255,0.03)", textAlign: "center" }}>
            <div style={{ fontSize: 20 }}>{c.flag}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>{c.name}</div>
            <div style={{ fontSize: 10, color: "#22d3ee", fontWeight: 600 }}>{c.vol}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const PivotSection = () => (
  <div>
    <div style={cardStyle("#6366f1", "10")}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <span style={{ fontSize: 28 }}>🎯</span>
        <div>
          <h4 style={{ color: "#818cf8", fontSize: 13, margin: 0, letterSpacing: "1px", textTransform: "uppercase" }}>Güncellenmiş Ürün Konsepti</h4>
          <h3 style={{ color: "#fff", fontSize: 22, margin: "4px 0 0", fontFamily: "Georgia, serif" }}>TradeGate Intelligence</h3>
        </div>
      </div>
      <p style={{ ...paraStyle, fontSize: 15 }}>
        <strong style={{color:"#c7d2fe"}}>Türk ihracatçı KOBİ'ler için "bu ülkeyle iş yapmalı mıyım?" sorusunu aksiyon olarak yanıtlayan self-servis platform.</strong>
      </p>
      <p style={paraStyle}>
        Maplecroft skor verir, biz karar verir. Maplecroft veri satarken biz "Irak'a un ihracatı için en iyi ay Eylül, LC kullan, döviz riski düşük, sevkiyat Mersin limanından 8 gün" der.
      </p>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
      {[
        { emoji: "❌", label: "ESKİ: Genel Risk Raporu", desc: "Nijerya risk skoru: 7.2/10, döviz volatilitesi yüksek...", color: "#f87171" },
        { emoji: "✅", label: "YENİ: İhracat Aksiyon Kartı", desc: "Irak'a tekstil ihracatı → Ödeme: LC (30 gün) önerisi, Sevkiyat: Mersin→Basra 12 gün, Maliyet: gümrük $1.8K, Risk: orta, en uygun tarih: Ekim-Kasım", color: "#4ade80" },
        { emoji: "❌", label: "ESKİ: Ham Veri Satışı", desc: "Almanya GDP: $4.2T, enflasyon: %2.4, tatiller: 13 gün...", color: "#f87171" },
        { emoji: "✅", label: "YENİ: Zamanlama Motoru", desc: "Almanya'ya sevkiyat: Noel sezonu KAÇMA (15 Eylül'e kadar gönder), Paskalya tatili dikkat, döviz trend lehte, şu an otomotiv parça talebi yüksek", color: "#4ade80" },
      ].map((item, i) => (
        <div key={i} style={cardStyle(item.color, "06")}>
          <div style={{ fontSize: 12, fontWeight: 700, color: item.color, marginBottom: 8 }}>{item.emoji} {item.label}</div>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, margin: 0 }}>{item.desc}</p>
        </div>
      ))}
    </div>
  </div>
);

const WhoPaySection = () => (
  <div>
    {[
      {
        title: "Türk KOBİ İhracatçı",
        canPay: true, color: "#22c55e",
        pain: "Yeni ülkeye giriş kararı. Almanya'dan sonra nereye açılmalı? Irak mı, BAE mi? Gümrük, tatil takvimi, ödeme riski bilinmiyor",
        value: "Yanlış ülke seçimi = $10-50K kayıp. Doğru zamanlama = %15-20 daha iyi kar marjı. Devletin e-ihracat rapor desteği %50-70 geri ödeme yapıyor — müşterinin gerçek maliyeti yarıya düşüyor",
        price: "₺1.500-9.000/ay ($45-270)",
        size: "180,396 ihracatçı firma (2024), her yıl artıyor"
      },
      {
        title: "Lojistik / Freight Forwarder",
        canPay: true, color: "#22c55e",
        pain: "Müşteriye teklif verirken destinasyon riskleri, tatil gecikmeleri, hava durumu aksaklıkları bilinmiyor",
        value: "Daha doğru teklif = margin koruması. White-label raporları kendi müşterilerine satabilir. Ürün maliyet değil gelir kalemi olur",
        price: "₺5.000-12.000/ay ($150-360)",
        size: "Türkiye'de 5.000+ aktif lojistik firma"
      },
      {
        title: "İhracatçı Birliği / Ticaret Odası",
        canPay: true, color: "#38bdf8",
        pain: "Üyelerine dijital araç sunma ihtiyacı, devlet teşvikleri ile uyumlu rapor üretme",
        value: "Toplu lisans ile üyelerine değer sağlar, üye memnuniyeti artar, devlet teşvik raporları üretilebilir",
        price: "Kurumsal lisans: $2K-5K/ay (1000+ üyeye erişim)",
        size: "61 ihracatçı birliği + 365 ticaret odası"
      },
      {
        title: "Yatırımcı / PE Fonu",
        canPay: false, color: "#ef4444",
        pain: "Emerging market analizi",
        value: "Bloomberg/Maplecroft/S&P zaten kullanıyor. Biz bu müşteriye değer sunamayız, hedeflememeliyiz.",
        price: "—", size: "—"
      },
    ].map((p, i) => (
      <div key={i} style={{ ...cardStyle(p.color, p.canPay ? "06" : "04"), marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h4 style={{ color: "#fff", fontSize: 16, margin: 0 }}>{p.title}</h4>
          <span style={{ padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: `${p.color}20`, color: p.color }}>
            {p.canPay ? "PARA ÖDER ✓" : "HEDEFLEME ✗"}
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: p.canPay ? "1fr 1fr 1fr" : "1fr", gap: 16 }}>
          {[
            { label: "Acı Noktası", val: p.pain },
            ...(p.canPay ? [
              { label: "Değer = Para", val: p.value },
              { label: "Ödeme Kapasitesi", val: p.price, extra: p.size }
            ] : [{ label: "Neden Değil?", val: p.value }])
          ].map((field, j) => (
            <div key={j}>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>{field.label}</div>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", margin: 0, lineHeight: 1.6 }}>{field.val}</p>
              {field.extra && <p style={{ fontSize: 11, color: "rgba(255,255,255,0.35)", margin: "4px 0 0" }}>{field.extra}</p>}
            </div>
          ))}
        </div>
      </div>
    ))}
  </div>
);

const ApiAuditSection = () => {
  const apis = [
    { name: "REST Countries", verdict: "✅ CORE", color: "#4ade80", what: "Ülke bilgileri: dil, para, bölge, saat dilimi, sınırlar", use: "Ülke profil kartları — tüm temel bilgiler", limit: "Ücretsiz, sınırsız" },
    { name: "World Bank API 🆕", verdict: "✅ CORE", color: "#4ade80", what: "GDP, enflasyon, iş yapma kolaylığı, lojistik performans endeksi", use: "Ekonomik sağlık skoru, iş ortamı değerlendirmesi", limit: "Ücretsiz, sınırsız — OLMAZsa OLMAZ" },
    { name: "UN Comtrade 🆕", verdict: "✅ CORE", color: "#4ade80", what: "Ülkeler arası ticaret verileri, ürün bazlı ihracat/ithalat", use: "\"Almanya yılda $2.1B tekstil ithal ediyor\" = talep kanıtı", limit: "Ücretsiz, kayıt gerekli" },
    { name: "Calendarific", verdict: "✅ CORE", color: "#4ade80", what: "190+ ülke tatilleri", use: "İŞ GÜNÜ HESABI — tek başına para eder. Sevkiyat planlaması, ödeme vade hesabı", limit: "$16/ay — çok ucuz, çok değerli" },
    { name: "Fixer / Exchange Rates", verdict: "✅ CORE", color: "#4ade80", what: "170+ para birimi, gerçek zamanlı + tarihi", use: "Döviz volatilite skoru, hedge zamanlaması, maliyet hesaplama", limit: "$10/ay — kesinlikle gerekli" },
    { name: "Weatherstack", verdict: "✅ YARDIMCI", color: "#38bdf8", what: "Hava durumu (gerçek zamanlı + 2008'den beri tarihi)", use: "Sevkiyat penceresi, tarımsal ihracat zamanlama, liman operasyonu riski", limit: "$10/ay — tarım ihracatçıları için kritik" },
    { name: "News API (GNews)", verdict: "✅ YARDIMCI", color: "#38bdf8", what: "Haber arama, ülke/konu filtresi", use: "Kriz uyarısı: grev, siyasi kriz, doğal afet. AI sentiment ile otomatik sinyal", limit: "Free: 100 req/gün, Paid: $450/ay — v2'de" },
    { name: "Marketstack", verdict: "✅ YARDIMCI", color: "#38bdf8", what: "30+ borsa, hisse fiyatları", use: "Hedef ülke ekonomik sağlık indikatörü", limit: "$10/ay" },
    { name: "Aviationstack", verdict: "⚠️ SINIRLI", color: "#fbbf24", what: "Yolcu uçuş verileri", use: "Kargo odaklı değil. Hub bağlantı skoru olarak marjinal", limit: "Kaldır, yerine liman/rota verileri ekle" },
    { name: "IPstack", verdict: "❌ GEREKSİZ", color: "#ef4444", what: "IP → lokasyon", use: "İhracatçı zaten hedef ülkesini biliyor. Gereksiz maliyet", limit: "Kaldır" },
    { name: "AbuseIPDB / URLScan", verdict: "❌ GEREKSİZ", color: "#ef4444", what: "IP/URL güvenlik", use: "Ticari karar için irrelevant", limit: "Kaldır" },
  ];

  const core = apis.filter(a => a.verdict.includes("CORE")).length;
  const helper = apis.filter(a => a.verdict.includes("YARDIMCI")).length;

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 18 }}>
        {[
          { label: "Core API", count: core, color: "#4ade80" },
          { label: "Yardımcı", count: helper, color: "#38bdf8" },
          { label: "Sınırlı", count: 1, color: "#fbbf24" },
          { label: "Kaldırılacak", count: 2, color: "#ef4444" },
        ].map((s) => (
          <div key={s.label} style={{ textAlign: "center", padding: 12, borderRadius: 10, background: `${s.color}08`, border: `1px solid ${s.color}15` }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.count}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {apis.map((api, i) => (
        <details key={i} style={{ borderRadius: 10, background: `${api.color}04`, border: `1px solid ${api.color}12`, overflow: "hidden", marginBottom: 6 }}>
          <summary style={{ padding: "12px 18px", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "#fff", listStyle: "none" }}>
            <span style={{ padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700, background: `${api.color}18`, color: api.color, whiteSpace: "nowrap" }}>{api.verdict}</span>
            <span style={{ fontWeight: 600 }}>{api.name}</span>
          </summary>
          <div style={{ padding: "0 18px 14px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            {[
              { label: "Ne Sunuyor?", val: api.what },
              { label: "Üründeki Rolü", val: api.use },
              { label: "Maliyet", val: api.limit },
            ].map((f) => (
              <div key={f.label}>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", marginBottom: 3, textTransform: "uppercase" }}>{f.label}</div>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0, lineHeight: 1.6 }}>{f.val}</p>
              </div>
            ))}
          </div>
        </details>
      ))}

      <div style={{ ...cardStyle("#6366f1", "10"), marginTop: 16 }}>
        <h4 style={{ ...labelStyle, color: "#818cf8" }}>Toplam API Maliyeti</h4>
        <p style={paraStyle}>
          Core 5 API: REST Countries (free) + World Bank (free) + UN Comtrade (free) + Calendarific ($16) + Fixer ($10) = <strong style={{color: "#4ade80"}}>$26/ay</strong>.
          Yardımcı 3 API: Weatherstack ($10) + Marketstack ($10) + News API (free tier başlangıç) = <strong style={{color: "#38bdf8"}}>$20/ay</strong>.
          Toplam: <strong style={{color: "#fff"}}>~$46/ay üretim maliyeti</strong>. Tek bir $49'lık müşteri bile API maliyetini karşılar.
        </p>
      </div>
    </div>
  );
};

const PricingSection = () => {
  const plans = [
    {
      name: "Keşif", price: "₺1.500", usd: "~$45", period: "/ay", color: "#38bdf8",
      target: "Yeni ihracata başlayan KOBİ'ler",
      features: ["5 ülke raporu/ay", "Temel risk skoru + iş takvimi", "Döviz trendi (30 gün)", "Ülke karşılaştırma (2 ülke)", "Devlet teşvik rapor formatı"],
      value: "Bir danışmana tek seferlik ₺50-100K ödeme yerine sürekli güncel veri. Devlet %50-70 geri ödüyor."
    },
    {
      name: "Operasyon", price: "₺4.500", usd: "~$135", period: "/ay", color: "#a78bfa", highlight: true,
      target: "Aktif ihracatçılar, tedarik yöneticileri",
      features: ["Sınırsız ülke raporu", "Sevkiyat penceresi optimizasyonu", "Döviz volatilite uyarıları", "Tedarikçi ülke monitoring (10)", "Ticaret hacmi verileri", "İhracat aksiyon kartları", "API erişimi"],
      value: "Tek bir kötü zamanlama $5-20K kayıp. Yıllık maliyet ₺54K, kurtardığı para ₺200K+"
    },
    {
      name: "Kurumsal", price: "₺12.000", usd: "~$360", period: "/ay", color: "#f59e0b",
      target: "Lojistik firmalar, ticaret odaları",
      features: ["Her şey dahil", "50 ülke eş zamanlı izleme", "White-label raporlar", "Slack/webhook uyarılar", "5 kullanıcı koltuğu", "Dedicated destek", "İhracatçı birliği entegrasyonu"],
      value: "Lojistik firmalar raporları müşterilerine satabilir = gelir kalemi. Ticaret odaları üyelerine sunabilir."
    },
  ];

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {plans.map((plan) => (
          <div key={plan.name} style={{ padding: "26px 22px", borderRadius: 16, background: plan.highlight ? `${plan.color}06` : "#0a0a12", border: `1px solid ${plan.color}${plan.highlight ? "35" : "12"}`, position: "relative" }}>
            {plan.highlight && (
              <div style={{ position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", padding: "4px 14px", borderRadius: 20, background: plan.color, color: "#000", fontSize: 10, fontWeight: 700 }}>EN POPÜLER</div>
            )}
            <h3 style={{ color: plan.color, fontSize: 13, margin: 0, letterSpacing: "1px", textTransform: "uppercase" }}>{plan.name}</h3>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4, margin: "8px 0 2px" }}>
              <span style={{ fontSize: 32, fontWeight: 700, color: "#fff", fontFamily: "Georgia, serif" }}>{plan.price}</span>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.4)" }}>{plan.period}</span>
            </div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 16 }}>{plan.usd}/ay</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginBottom: 14 }}>{plan.target}</div>

            {plan.features.map((f, i) => (
              <div key={i} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
                <span style={{ color: plan.color, fontSize: 11 }}>→</span>
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.65)" }}>{f}</span>
              </div>
            ))}

            <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: 8, background: `${plan.color}08`, border: `1px dashed ${plan.color}25` }}>
              <div style={{ fontSize: 10, color: plan.color, fontWeight: 600, marginBottom: 4 }}>NEDEN PARA EDER?</div>
              <p style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", margin: 0, lineHeight: 1.6 }}>{plan.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ ...cardStyle("#f59e0b", "08"), marginTop: 16 }}>
        <h4 style={{ ...labelStyle, color: "#fbbf24" }}>Ek Gelir Kanalları</h4>
        <p style={paraStyle}>
          <strong style={{color:"#fbbf24"}}>Tek seferlik rapor: ₺900 ($29)</strong> — İhracat Yapılabilirlik Raporu. Devlet desteği kapsamında müşteriye %50-70 geri dönüyor.
          <br/><strong style={{color:"#fbbf24"}}>İhracatçı birliği toplu lisans: ₺60K-150K/ay</strong> — 1000+ üyeye erişim.
          <br/><strong style={{color:"#fbbf24"}}>White-label API: Custom fiyat</strong> — Lojistik yazılımlarına entegrasyon.
        </p>
      </div>
    </div>
  );
};

const MissingSection = () => (
  <div>
    <div style={cardStyle("#a78bfa", "08")}>
      <h4 style={{ ...labelStyle, color: "#c4b5fd" }}>Bu Noktaya Kadar Analiz Edilen vs Edilmeyen</h4>
    </div>

    {[
      {
        status: "✅", label: "ANALİZ EDİLDİ", color: "#4ade80",
        items: [
          "Rekabet analizi (Maplecroft, S&P, Eurasia, BlackRock)",
          "API teknik yeterlilik ve maliyet analizi",
          "Hedef müşteri segmentasyonu ve ödeme kapasitesi",
          "Türkiye ihracat pazarı büyüklüğü ve trendleri",
          "Fiyatlandırma modeli ve paket yapısı",
          "Maplecroft ile doğrudan karşılaştırma ve farklılaşma",
          "Devlet teşvikleri uyumu (e-ihracat destekleri)"
        ]
      },
      {
        status: "🔶", label: "ARAŞTIRILMASI GEREKEN", color: "#fbbf24",
        items: [
          "Teknik MVP mimarisi — Hangi tech stack? React + Node? Vercel? Supabase?",
          "Hukuki yapı — Veri lisansları (UN Comtrade, World Bank TOS). API'lerin ticari kullanım izinleri detaylı incelenmeli",
          "Gerçek müşteri validasyonu — 10-20 ihracatçı KOBİ ile görüşme (problem-solution interview)",
          "AI/LLM entegrasyonu — Haber sentiment analizi için hangi model? Maliyet? OpenAI API mi, local model mi?",
          "GTM (Go-to-Market) detayı — TİM ile partnership nasıl kurulur? İhracatçı birliği onboarding süreci?",
          "Churn riski — İhracatçı raporu aldıktan sonra neden abone kalmaya devam eder? Retention hook nedir?",
          "Döviz stratejisi — TL ile mi fiyatla, USD mi? TL'de enflasyon riski, USD'de ödeme bariyeri",
        ]
      },
      {
        status: "🔴", label: "KRİTİK EKSİK — YAPMADAN BAŞLAMA", color: "#f87171",
        items: [
          "Müşteri keşif görüşmeleri (en az 15-20 ihracatçı KOBİ) — Gerçekten bu problemi yaşıyorlar mı? Para öderler mi?",
          "MVP'nin 1 haftalık smoke test'i — Landing page + waitlist ile talep ölçümü (100+ kayıt hedefi)",
          "Unit economics detayı — Müşteri edinme maliyeti (CAC) vs yaşam boyu değeri (LTV). LinkedIn Ads Türkiye ihracatçılarına ne kadara ulaşıyor?",
        ]
      }
    ].map((group) => (
      <div key={group.label} style={{ ...cardStyle(group.color, "06"), marginTop: 12 }}>
        <h4 style={{ ...labelStyle, color: group.color }}>{group.status} {group.label}</h4>
        {group.items.map((item, i) => (
          <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <span style={{ color: group.color, flexShrink: 0, fontSize: 11 }}>→</span>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.6 }}>{item}</span>
          </div>
        ))}
      </div>
    ))}

    <div style={{ ...cardStyle("#06b6d4", "08"), marginTop: 16 }}>
      <h4 style={{ ...labelStyle, color: "#22d3ee" }}>Benim Eklemem Gereken Şeyler</h4>
      <p style={paraStyle}>
        <strong style={{color:"#22d3ee"}}>1. Retention Hook Önerisi:</strong> Statik rapor = bir kere al, git. Bunun yerine 
        "izleme modu" kur: müşteri hedef ülkelerini ekler, döviz şoku / tatil yaklaşımı / kriz haberi geldiğinde 
        otomatik push notification alır. Bu, Mailchimp'in "campaign" modelinin ihracat versiyonu — sürekli değer = sürekli abonelik.
      </p>
      <p style={paraStyle}>
        <strong style={{color:"#22d3ee"}}>2. Ağ Etkisi:</strong> İhracatçılar anonim olarak "hangi ülkeye ne zaman gönderim yaptığını" 
        paylaşırsa, platform zamanla "Türkiye'den Almanya'ya tekstil gönderen firmaların %68'i Eylül-Ekim'de gönderiyor" 
        gibi benchmark verisi üretir. Bu veri başka hiçbir yerde yok — ve ağ büyüdükçe değer artar.
      </p>
      <p style={paraStyle}>
        <strong style={{color:"#22d3ee"}}>3. KOSGEB Desteği:</strong> KOSGEB "Dijital Dönüşüm" destekleri kapsamında 
        KOBİ'lerin SaaS aboneliklerinin bir kısmı desteklenebilir. Bu hem müşterin maliyetini düşürür hem de devlet onayı = güvenilirlik sinyali.
      </p>
    </div>
  </div>
);

const RoadmapSection = () => {
  const phases = [
    {
      phase: "Hafta 1-2", title: "Validasyon", color: "#ef4444",
      items: ["Landing page + 'İhracat Ülke Raporu' teaser", "LinkedIn'de 500 Türk ihracatçıya hedefli reklam", "Waitlist formu — hedef: 100+ kayıt", "15-20 ihracatçı KOBİ ile problem-solution görüşme"],
      cost: "$50-100 (LinkedIn Ads)", kpi: "100 waitlist, 15 görüşme"
    },
    {
      phase: "Hafta 3-6", title: "MVP: Ülke Karşılaştırma", color: "#38bdf8",
      items: ["REST Countries + World Bank + Fixer + Calendarific → ülke profil kartı", "Basit web app (Next.js + Vercel — free hosting)", "3-5 ülke karşılaştırma, döviz trendi, iş günü hesabı", "İlk 20 beta kullanıcıya açılış, feedback toplama"],
      cost: "API: $0 (free tier yeterli)", kpi: "20 aktif beta, 5+ olumlu feedback"
    },
    {
      phase: "Hafta 7-12", title: "v1.0: İhracat Aksiyon Kartları", color: "#a78bfa",
      items: ["UN Comtrade entegrasyonu — ticaret hacmi verileri", "Weatherstack — sevkiyat penceresi önerisi", "PDF İhracat Yapılabilirlik Raporu çıktısı (₺900/rapor)", "Stripe/Iyzico entegrasyonu, Türkçe + İngilizce", "TİM / ihracatçı birlikleri ile ilk iletişim"],
      cost: "API: ~$46/ay", kpi: "50 ücretli kullanıcı, ₺25K+ MRR"
    },
    {
      phase: "Ay 4-8", title: "Büyüme: İzleme + Uyarı", color: "#f59e0b",
      items: ["Ülke izleme modu — push uyarılar (döviz, kriz, tatil)", "News API + basit sentiment analizi", "White-label rapor (Kurumsal plan)", "İhracatçı birliği toplu lisans pilot", "KOSGEB dijital dönüşüm desteği başvurusu"],
      cost: "API: ~$100/ay", kpi: "200+ abone, ₺100K+ MRR"
    },
    {
      phase: "Ay 9-18", title: "Platform + Genişleme", color: "#22c55e",
      items: ["Benchmark verileri (anonim ihracat trend data)", "MENA + Balkan pazarlarına İngilizce + Arapça", "Lojistik yazılımlarına API entegrasyonu", "Sektörel özelleştirme (tekstil, gıda, otomotiv)", "Seed round hazırlığı"],
      cost: "API: ~$300/ay", kpi: "1000+ abone, ₺500K+ MRR"
    },
  ];

  return (
    <div>
      {phases.map((p, i) => (
        <div key={i} style={{ ...cardStyle(p.color, "05"), marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div>
              <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 6, background: `${p.color}18`, color: p.color, fontSize: 11, fontWeight: 700, marginBottom: 6 }}>{p.phase}</span>
              <h4 style={{ color: "#fff", fontSize: 16, margin: 0 }}>{p.title}</h4>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>Maliyet</div>
              <div style={{ fontSize: 12, color: p.color, fontWeight: 600 }}>{p.cost}</div>
            </div>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {p.items.map((item, j) => (
              <div key={j} style={{ padding: "5px 12px", borderRadius: 6, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{item}</div>
            ))}
          </div>
          <div style={{ marginTop: 10, display: "inline-block", padding: "6px 12px", borderRadius: 6, background: `${p.color}10` }}>
            <span style={{ fontSize: 11, color: p.color, fontWeight: 600 }}>KPI: {p.kpi}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// ========== STYLES & MAIN ==========

const cardStyle = (color, alpha) => ({
  padding: "22px 26px",
  borderRadius: 14,
  background: `${color}${alpha}`,
  border: `1px solid ${color}20`,
});

const labelStyle = {
  fontSize: 14, fontWeight: 700, margin: "0 0 10px", letterSpacing: "0.3px"
};

const paraStyle = {
  fontSize: 14, color: "rgba(255,255,255,0.7)", lineHeight: 1.8, margin: "0 0 8px"
};

const renderers = {
  maplecroft: MaplecroftSection,
  "turkey-strategy": TurkeyStrategySection,
  pivot: PivotSection,
  "who-pays": WhoPaySection,
  "api-audit": ApiAuditSection,
  pricing: PricingSection,
  missing: MissingSection,
  roadmap: RoadmapSection,
};

export default function TradeGateAnalysis() {
  const [active, setActive] = useState("maplecroft");
  const Renderer = renderers[active];

  return (
    <div style={{ minHeight: "100vh", background: "#06060B", color: "#fff", fontFamily: "'Segoe UI', -apple-system, sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; }
        details > summary { list-style: none; }
        details > summary::-webkit-details-marker { display: none; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
      `}</style>

      <div style={{ padding: "44px 32px 28px", maxWidth: 980, margin: "0 auto" }}>
        <div style={{ display: "inline-block", padding: "5px 14px", borderRadius: 20, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", fontSize: 11, color: "rgba(255,255,255,0.4)", letterSpacing: "1px", textTransform: "uppercase", marginBottom: 18 }}>
          Güncellenmiş Fizibilite Analizi v2
        </div>
        <h1 style={{ fontFamily: "Georgia, serif", fontSize: 34, fontWeight: 700, lineHeight: 1.2, margin: "0 0 6px", color: "#fff" }}>
          TradeGate Intelligence
        </h1>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", margin: 0 }}>
          Türk KOBİ ihracatçıları için aksiyon odaklı uluslararası ticaret zekası
        </p>
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "0 32px", display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 28 }}>
        {sections.map((s) => (
          <button key={s.id} onClick={() => setActive(s.id)} style={{
            padding: "9px 16px", borderRadius: 8,
            border: `1px solid ${active === s.id ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.05)"}`,
            background: active === s.id ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.015)",
            color: active === s.id ? "#fff" : "rgba(255,255,255,0.4)",
            fontSize: 12, fontWeight: active === s.id ? 600 : 400,
            cursor: "pointer", transition: "all 0.15s", fontFamily: "inherit",
            display: "flex", alignItems: "center", gap: 5,
          }}>
            <span style={{ fontSize: 13 }}>{s.icon}</span>{s.title}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "0 32px 72px" }}>
        {Renderer && <Renderer />}
      </div>
    </div>
  );
}

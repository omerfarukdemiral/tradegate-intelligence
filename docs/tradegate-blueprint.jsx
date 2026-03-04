import { useState } from "react";

const tabs = [
  { id: "design", label: "Design System" },
  { id: "sitemap", label: "Site Map" },
  { id: "pages", label: "Sayfa Detaylari" },
  { id: "stack", label: "Tech Stack" },
  { id: "checklist", label: "Dev Checklist" },
];

const box = { padding: "12px 16px", borderRadius: 10, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" };

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h3 style={{ fontSize: 17, fontWeight: 600, color: "#E2E8F0", margin: "0 0 12px", fontFamily: "Georgia, serif" }}>{title}</h3>
      {children}
    </div>
  );
}

function GridRow({ cols, widths, data, headerColor }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: widths, gap: 10, ...box, marginBottom: 4 }}>
      {data.map((d, i) => (
        <span key={i} style={{ fontSize: i === 0 ? 13 : 12, fontWeight: i === 0 ? 600 : 400, color: i === 0 ? (headerColor || "#0EA5E9") : "#94A3B8", lineHeight: 1.5 }}>{d}</span>
      ))}
    </div>
  );
}

/* ===== DESIGN SYSTEM ===== */
const DesignTab = () => (
  <div>
    <Section title="Marka Tonu">
      <div style={{ ...box, background: "#10B98108", borderColor: "#10B98120" }}>
        <p style={{ margin: 0, fontSize: 14, color: "#94A3B8", lineHeight: 1.8 }}>
          <strong style={{ color: "#E2E8F0" }}>Premium fintech + editorial clarity.</strong> Bloomberg'in data yogunlugu + Stripe'in temizligi + The Economist'in otoritesi. Dark mode primary. Guven, seffaflik, profesyonellik.
        </p>
      </div>
    </Section>

    <Section title="Renk Paleti">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 8 }}>
        {[
          { n: "Ink", h: "#0A0F1C", u: "BG Primary", t: "#fff" },
          { n: "Slate", h: "#111827", u: "BG Surface", t: "#fff" },
          { n: "Steel", h: "#1E293B", u: "BG Elevated", t: "#fff" },
          { n: "Mist", h: "#94A3B8", u: "Text Secondary", t: "#000" },
          { n: "Cloud", h: "#E2E8F0", u: "Text Primary", t: "#000" },
          { n: "Snow", h: "#F8FAFC", u: "Text Emphasis", t: "#000" },
        ].map(c => (
          <div key={c.n} style={{ borderRadius: 10, overflow: "hidden" }}>
            <div style={{ background: c.h, height: 52, display: "flex", alignItems: "flex-end", padding: "0 8px 4px" }}>
              <span style={{ fontSize: 10, color: c.t, opacity: 0.7 }}>{c.h}</span>
            </div>
            <div style={{ padding: "6px 8px", background: "rgba(255,255,255,0.03)" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#E2E8F0" }}>{c.n}</div>
              <div style={{ fontSize: 9, color: "#64748B" }}>{c.u}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginTop: 10 }}>
        {[
          { n: "Emerald", h: "#10B981", u: "Pozitif / CTA" },
          { n: "Amber", h: "#F59E0B", u: "Uyari" },
          { n: "Rose", h: "#F43F5E", u: "Risk / Hata" },
          { n: "Sky", h: "#0EA5E9", u: "Info / Link" },
          { n: "Violet", h: "#8B5CF6", u: "Premium" },
        ].map(c => (
          <div key={c.n} style={{ borderRadius: 10, overflow: "hidden" }}>
            <div style={{ background: c.h, height: 36 }} />
            <div style={{ padding: "5px 8px", background: "rgba(255,255,255,0.03)" }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#E2E8F0" }}>{c.n}</div>
              <div style={{ fontSize: 9, color: "#64748B" }}>{c.u}</div>
            </div>
          </div>
        ))}
      </div>
    </Section>

    <Section title="Tipografi">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <div style={box}>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 28, color: "#F8FAFC", marginBottom: 6 }}>Newsreader</div>
          <div style={{ fontSize: 11, color: "#64748B", lineHeight: 1.6 }}>Display & Headings (Google Fonts). Editorial hissiyat, otorite. H1, H2, hero.</div>
        </div>
        <div style={box}>
          <div style={{ fontFamily: "system-ui, sans-serif", fontSize: 24, color: "#F8FAFC", marginBottom: 6 }}>DM Sans</div>
          <div style={{ fontSize: 11, color: "#64748B", lineHeight: 1.6 }}>Body & UI (Google Fonts). Temiz, okunabilir. Paragraf, buton, nav, data.</div>
        </div>
      </div>
      <div style={{ ...box, marginTop: 10 }}>
        <div style={{ fontSize: 10, color: "#64748B", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Type Scale</div>
        {[
          ["H1 Hero", "48px / 3rem", "500", "Newsreader"],
          ["H1", "36px / 2.25rem", "500", "Newsreader"],
          ["H2", "28px / 1.75rem", "500", "Newsreader"],
          ["H3", "20px / 1.25rem", "600", "DM Sans"],
          ["Body", "16px / 1rem", "400", "DM Sans"],
          ["Small", "14px / 0.875rem", "400", "DM Sans"],
          ["Caption", "12px / 0.75rem", "500", "DM Sans"],
        ].map(([l, s, w, f]) => (
          <div key={l} style={{ display: "grid", gridTemplateColumns: "80px 150px 50px 1fr", gap: 8, padding: "4px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
            <span style={{ fontSize: 11, color: "#0EA5E9", fontWeight: 600 }}>{l}</span>
            <span style={{ fontSize: 11, color: "#94A3B8" }}>{s}</span>
            <span style={{ fontSize: 11, color: "#64748B" }}>{w}</span>
            <span style={{ fontSize: 11, color: "#64748B" }}>{f}</span>
          </div>
        ))}
      </div>
    </Section>

    <Section title="UI Bilesenleri">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        <div style={box}>
          <div style={{ fontSize: 10, color: "#64748B", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Butonlar</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <button style={{ padding: "9px 18px", borderRadius: 8, border: "none", background: "#10B981", color: "#fff", fontSize: 13, fontWeight: 600 }}>Primary CTA</button>
            <button style={{ padding: "9px 18px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "#E2E8F0", fontSize: 13 }}>Secondary</button>
            <button style={{ padding: "7px 14px", borderRadius: 6, border: "none", background: "rgba(14,165,233,0.1)", color: "#0EA5E9", fontSize: 12 }}>Ghost</button>
          </div>
        </div>
        <div style={box}>
          <div style={{ fontSize: 10, color: "#64748B", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Kart</div>
          <div style={{ padding: 12, borderRadius: 8, background: "#111827", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#E2E8F0" }}>Almanya</span>
              <span style={{ padding: "2px 7px", borderRadius: 4, background: "#10B98118", color: "#10B981", fontSize: 9, fontWeight: 600 }}>Dusuk Risk</span>
            </div>
            <div style={{ fontSize: 10, color: "#64748B" }}>GDP: $4.2T | EUR/TRY: +2.3%</div>
          </div>
        </div>
        <div style={box}>
          <div style={{ fontSize: 10, color: "#64748B", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Ilkeler</div>
          {["Data once gelir", "Progressive disclosure", "Guven sinyalleri", "Micro-interactions"].map(p => (
            <div key={p} style={{ fontSize: 11, color: "#94A3B8", padding: "3px 0", borderBottom: "1px solid rgba(255,255,255,0.04)" }}>{p}</div>
          ))}
        </div>
      </div>
    </Section>
  </div>
);

/* ===== SITEMAP ===== */
const SiteMapTab = () => (
  <div>
    <Section title="Domain Yapisi">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ ...box, background: "#10B98108", borderColor: "#10B98120" }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#10B981" }}>tradegate.io</div>
          <div style={{ fontSize: 12, color: "#94A3B8" }}>Landing Page — SSG</div>
          <div style={{ fontSize: 11, color: "#64748B", marginTop: 6 }}>Marketing, SEO, CTA &rarr; app signup</div>
        </div>
        <div style={{ ...box, background: "#0EA5E908", borderColor: "#0EA5E920" }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#0EA5E9" }}>app.tradegate.io</div>
          <div style={{ fontSize: 12, color: "#94A3B8" }}>SaaS Platform — SSR</div>
          <div style={{ fontSize: 11, color: "#64748B", marginTop: 6 }}>Auth-gated uygulama</div>
        </div>
      </div>
    </Section>

    <Section title="Landing Sayfalari">
      {[
        ["/", "Ana Sayfa", "Hero + deger + fiyat + CTA", "P0"],
        ["/fiyatlandirma", "Fiyatlandirma", "3 plan + FAQ", "P0"],
        ["/ozellikler", "Ozellikler", "Feature showcase", "P1"],
        ["/iletisim", "Iletisim", "Form + email", "P1"],
      ].map(([p, n, d, pr]) => (
        <GridRow key={p} widths="120px 130px 1fr 40px" data={[p, n, d, pr]} headerColor="#10B981" />
      ))}
    </Section>

    <Section title="Platform Sayfalari">
      {[
        ["/login", "Giris", "Email + Google OAuth", "P0"],
        ["/register", "Kayit", "Form + plan + onboarding", "P0"],
        ["/dashboard", "Dashboard", "Izlenen ulkeler, uyarilar, stats", "P0"],
        ["/ulke/:code", "Ulke Profil", "Ekonomi, doviz, takvim, ticaret", "P0"],
        ["/karsilastir", "Karsilastirma", "2-5 ulke yan yana", "P0"],
        ["/aksiyon/:code", "Aksiyon Karti", "Sevkiyat + odeme + zamanlama", "P1"],
        ["/rapor", "Rapor", "PDF ihracat raporu", "P1"],
        ["/izleme", "Izleme", "Ulke listesi + uyari ayarlari", "P1"],
        ["/ayarlar", "Ayarlar", "Profil, abonelik, fatura", "P0"],
      ].map(([p, n, d, pr]) => (
        <GridRow key={p} widths="150px 120px 1fr 40px" data={[p, n, d, pr]} headerColor="#0EA5E9" />
      ))}
    </Section>

    <Section title="Kullanici Akislari">
      {[
        { l: "Ilk Deneyim", s: ["Hero", "Fiyat", "Kayit", "Onboarding", "Ilk rapor", "AHA"] },
        { l: "Gunluk", s: ["Dashboard", "Ulkeler", "Uyarilar", "Doviz", "Aksiyon"] },
        { l: "Rapor", s: ["Ulke sec", "Sektor sec", "Onizle", "PDF indir"] },
        { l: "Upgrade", s: ["Limit", "CTA", "Karsilastir", "Ode", "Pro"] },
      ].map(f => (
        <div key={f.l} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
          <span style={{ width: 100, fontSize: 12, fontWeight: 600, color: "#0EA5E9", flexShrink: 0 }}>{f.l}</span>
          {f.s.map((s, i) => (
            <span key={i} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ padding: "4px 9px", borderRadius: 5, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", fontSize: 11, color: "#94A3B8" }}>{s}</span>
              {i < f.s.length - 1 && <span style={{ color: "#334155", fontSize: 9 }}>&rarr;</span>}
            </span>
          ))}
        </div>
      ))}
    </Section>
  </div>
);

/* ===== PAGES ===== */
const PagesTab = () => (
  <div>
    <Section title="Landing — Section Akisi">
      {[
        ["1. Hero", "Baslik + alt baslik + CTA + dashboard preview", "Ilk 5 saniyede ne yaptigini anlat"],
        ["2. Guven Bari", "TIM, KOSGEB logolari veya 'X firma guveniyor'", "Social proof en onemli"],
        ["3. Problem-Cozum", "3 sutun: Sorun &rarr; TradeGate cozumu", "Max 3 cift"],
        ["4. Nasil Calisir", "3 adim: Ulke sec &rarr; Aksiyon &rarr; Karar", "Gorsel + basit"],
        ["5. Feature", "2-3 buyuk: Karsilastirma, Doviz, Aksiyon", "Interaktif olursa iyi"],
        ["6. Fiyat", "3 plan + yillik toggle", "TL primary, ($) secondary"],
        ["7. Tesvik CTA", "'Devlet destegi %50-70 geri oduyor'", "En guclu TR conversion"],
        ["8. Final CTA", "'Ucretsiz Basla — Kart gerekmez' + footer", "CTA tekrari"],
      ].map(([s, c, n]) => (
        <GridRow key={s} widths="130px 1fr 220px" data={[s, c, n]} headerColor="#0EA5E9" />
      ))}
    </Section>

    <Section title="App Dashboard — Layout">
      {[
        ["Sol Sidebar", "Logo + nav links + alt: plan, ayarlar", "200px, collapsed mode"],
        ["Ust Bar", "Ulke arama (autocomplete) + bildirim + profil", "Arama en onemli"],
        ["Ana Panel", "4 stat card + izlenen ulkeler + haber feed", "Bos state kritik"],
        ["Ulke Profil", "Bayrak + isim + risk — Tab: Genel, Ekonomi, Doviz, Takvim", "Progressive disclosure"],
        ["Karsilastirma", "Ulke secici + yan yana + chart", "En shareable sayfa"],
      ].map(([s, c, n]) => (
        <GridRow key={s} widths="130px 1fr 200px" data={[s, c, n]} headerColor="#10B981" />
      ))}
    </Section>
  </div>
);

/* ===== STACK ===== */
const StackTab = () => (
  <div>
    <Section title="Mimari: Basitlik > Olcek">
      <div style={{ ...box, background: "#10B98108", borderColor: "#10B98120" }}>
        <p style={{ margin: 0, fontSize: 14, color: "#94A3B8", lineHeight: 1.8 }}>Hedef 50 odeme yapan musteri. Docker/K8s/microservice YOK. Tek repo, tek framework, tek DB, tek deploy. Karmasiklik dusman.</p>
      </div>
    </Section>

    <Section title="Stack">
      {[
        ["Framework", "Next.js 14 (App Router)", "Landing SSG + App SSR tek codebase. Vercel 0-config."],
        ["Styling", "Tailwind CSS + shadcn/ui", "Hizli prototipleme. shadcn kopyala-yapistir."],
        ["Auth", "Supabase Auth", "Email + Google OAuth. Row Level Security."],
        ["Database", "Supabase (PostgreSQL)", "Free: 500MB. Auth + DB + Storage tek paket."],
        ["Cache", "Upstash Redis", "Doviz=1h cache. API maliyeti %90 duser."],
        ["Odeme", "Iyzico + Stripe", "TL + USD. BKM Express."],
        ["Email", "Resend", "3K/ay free. React Email template."],
        ["PDF", "@react-pdf/renderer", "JSX ile PDF. Ihracat raporlari."],
        ["Charts", "Recharts", "Doviz trend, risk grafikleri."],
        ["Deploy", "Vercel", "Next.js native, free tier, auto-preview."],
      ].map(([l, t, w]) => (
        <GridRow key={l} widths="100px 220px 1fr" data={[l, t, w]} />
      ))}
    </Section>

    <Section title="Proje Yapisi">
      <pre style={{ padding: 16, borderRadius: 10, background: "#111827", border: "1px solid rgba(255,255,255,0.06)", color: "#94A3B8", fontSize: 12, lineHeight: 1.8, fontFamily: "monospace", overflow: "auto", margin: 0 }}>{`tradegate/
  app/
    (marketing)/        # tradegate.io
      page.tsx           # Ana sayfa
      fiyatlandirma/
      layout.tsx
    (platform)/         # app.tradegate.io
      dashboard/
      ulke/[code]/
      karsilastir/
      rapor/
      izleme/
      ayarlar/
      layout.tsx
    (auth)/
      login/
      register/
    api/
      country/[code]/
      currency/
      calendar/
      trade/
  components/
    ui/                  # shadcn base
    marketing/
    platform/
    shared/
  lib/
    api/                 # External API wrappers
      rest-countries.ts
      world-bank.ts
      fixer.ts
      calendarific.ts
      comtrade.ts
    supabase/
    utils/
  next.config.js`}</pre>
    </Section>

    <Section title="Kurulum Komutlari">
      <pre style={{ padding: 14, borderRadius: 10, background: "#111827", border: "1px solid rgba(255,255,255,0.06)", color: "#10B981", fontSize: 12, lineHeight: 2, fontFamily: "monospace", margin: 0 }}>{`npx create-next-app@latest tradegate --ts --tailwind --app
npm i @supabase/supabase-js @supabase/auth-helpers-nextjs
npm i recharts @react-pdf/renderer lucide-react
npm i class-variance-authority clsx tailwind-merge
npx shadcn@latest init
npx shadcn@latest add button card input dialog tabs badge

# .env.local
NEXT_PUBLIC_SUPABASE_URL=xxx
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
FIXER_API_KEY=xxx
CALENDARIFIC_API_KEY=xxx`}</pre>
    </Section>
  </div>
);

/* ===== CHECKLIST ===== */
const ChecklistTab = () => (
  <div>
    <Section title="Haftalik Plan">
      {[
        { w: "Hafta 1", t: "Temel + Landing", c: "#F43F5E", tasks: ["Next.js + Tailwind + shadcn kurulum", "Design token CSS variables", "Landing layout (nav+footer+responsive)", "Hero + guven bari + problem-cozum", "Fiyatlandirma section", "Vercel deploy + domain"] },
        { w: "Hafta 2", t: "Auth + App Shell", c: "#F59E0B", tasks: ["Supabase proje + auth config", "Login / Register sayfalari", "App layout: sidebar + topbar", "Onboarding flow (3 adim)", "Dashboard bos state", "Protected route middleware"] },
        { w: "Hafta 3", t: "Core API + Ulke Profil", c: "#10B981", tasks: ["REST Countries wrapper + cache", "World Bank wrapper + cache", "Fixer wrapper + cache", "Calendarific wrapper + cache", "Ulke profil sayfasi", "Doviz trend grafigi (Recharts)", "Is gunu hesaplayici"] },
        { w: "Hafta 4", t: "Karsilastirma + Dashboard", c: "#0EA5E9", tasks: ["Karsilastirma sayfasi (2-5 ulke)", "Dashboard: izlenen ulkeler grid", "Dashboard: doviz ozet", "Ulke arama autocomplete", "DB schema: kullanici tercihleri"] },
        { w: "Hafta 5-6", t: "Odeme + Rapor + Polish", c: "#8B5CF6", tasks: ["Iyzico/Stripe entegrasyonu", "Abonelik paketleri", "PDF rapor (React-PDF)", "Mobile responsive kontrol", "Loading/error states", "Beta kullanici onboarding"] },
      ].map(w => (
        <div key={w.w} style={{ padding: "14px 18px", borderRadius: 12, background: `${w.c}08`, border: `1px solid ${w.c}18`, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <span style={{ padding: "3px 10px", borderRadius: 6, background: `${w.c}22`, color: w.c, fontSize: 11, fontWeight: 700 }}>{w.w}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#E2E8F0" }}>{w.t}</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {w.tasks.map((t, i) => (
              <div key={i} style={{ padding: "4px 10px", borderRadius: 5, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", fontSize: 11, color: "#94A3B8" }}>{"[ ] " + t}</div>
            ))}
          </div>
        </div>
      ))}
    </Section>

    <Section title="Altin Kurallar">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {[
          ["Her API cagrisini cache'le", "Doviz=1h, ulke=24h, tatil=1w"],
          ["Veri kaynagini goster", "'Kaynak: World Bank 2024' etiketi"],
          ["Bos state tasarla", "Yeni kullanici onboarding karti gorsun"],
          ["Error state tasarla", "API cokerse cache + uyari banner"],
          ["Mobile-first", "Sidebar=bottom nav, tablo=kart"],
          ["Ilk yukleme < 3sn", "Lighthouse 90+, skeleton loading"],
        ].map(([r, d]) => (
          <div key={r} style={{ ...box }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#F43F5E", marginBottom: 2 }}>{r}</div>
            <div style={{ fontSize: 11, color: "#64748B" }}>{d}</div>
          </div>
        ))}
      </div>
    </Section>
  </div>
);

const renderers = { design: DesignTab, sitemap: SiteMapTab, pages: PagesTab, stack: StackTab, checklist: ChecklistTab };

export default function Blueprint() {
  const [active, setActive] = useState("design");
  const R = renderers[active];

  return (
    <div style={{ minHeight: "100vh", background: "#0A0F1C", color: "#E2E8F0", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ padding: "36px 28px 20px", maxWidth: 980, margin: "0 auto" }}>
        <div style={{ fontSize: 10, color: "#64748B", letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6 }}>Development Blueprint</div>
        <h1 style={{ fontSize: 28, fontWeight: 600, margin: "0 0 2px", fontFamily: "Georgia, serif", color: "#F8FAFC" }}>TradeGate Intelligence</h1>
        <p style={{ fontSize: 13, color: "#64748B", margin: 0 }}>Design System + Site Map + Tech Stack + Dev Checklist</p>
      </div>
      <div style={{ maxWidth: 980, margin: "0 auto", padding: "0 28px", display: "flex", gap: 3, marginBottom: 24 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActive(t.id)} style={{ padding: "8px 14px", borderRadius: 7, border: active === t.id ? "1px solid #1E293B" : "1px solid transparent", background: active === t.id ? "#111827" : "transparent", color: active === t.id ? "#E2E8F0" : "#64748B", fontSize: 12, fontWeight: active === t.id ? 600 : 400, cursor: "pointer", fontFamily: "inherit" }}>
            {t.label}
          </button>
        ))}
      </div>
      <div style={{ maxWidth: 980, margin: "0 auto", padding: "0 28px 60px" }}>{R && <R />}</div>
    </div>
  );
}

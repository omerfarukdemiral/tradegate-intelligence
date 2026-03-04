# TradeGate Intelligence — Platform Değerlendirme Raporu

**Tarih:** 4 Mart 2026
**Versiyon:** Sprint 2 Sonrası (Faz 2 ~65% tamamlanma)
**Branch:** `developer`

---

## 1. Genel Platform Durumu

### Sayısal Özet

| Metrik | Değer |
|--------|-------|
| Platform Sayfaları | 8 (Dashboard, Ülke Profil, Aksiyon Kartı, Karşılaştırma, Raporlar, İzleme, Ayarlar, Onboarding) |
| API Route | 33 (8 harici veri + 6 auth + 8 kullanıcı + 3 ödeme + 3 email/iletişim + 5 diğer) |
| Harici Veri Kaynağı | 6 API (REST Countries, World Bank, Frankfurter, Nager.Date, UN Comtrade, Open-Meteo) |
| DB Modelleri | 8 (User, WatchedCountry, Report, Alert, WatchRule, NotificationPreference, Subscription, Payment) |
| Fiyat Planları | 3 (Keşif ₺1.500, Operasyon ₺4.500, Kurumsal ₺12.000/ay) |

### Tamamlanan Altyapı

- JWT auth + middleware route protection (jose — Edge Runtime uyumlu)
- PostgreSQL + Prisma 7 (8 model, 6 enum)
- Docker 3-service setup (db, backend, frontend) — konfigüre edilebilir portlar
- PayTR ödeme altyapısı (iframe token, callback, subscription yönetimi)
- Email şablon sistemi (Resend — 5 şablon hazır)
- Plan limitleri enforcement + trial guard
- In-memory API caching (SHORT/MEDIUM/LONG TTL stratejisi)
- Aksiyon motoru (6 veri kaynağını birleştiren composit analiz)

---

## 2. PRD Uyum Durumu (Faz Bazlı)

### Faz 1 — MVP: ✅ ~95% Tamamlandı

| PRD Özellik | Durum | Detay |
|-------------|-------|-------|
| Landing Page (8 section) | ✅ | Hero, Trust, Problem-Solution, HowItWorks, Features, Pricing, Incentive, CTA |
| Login / Register | ✅ | Email/password + Google OAuth |
| Onboarding Flow | ✅ | 4 adım dialog |
| Ülke Profil Kartı (5 tab) | ✅ | Genel, Ekonomi, Döviz, Takvim, Sevkiyat |
| Döviz Trendi Grafiği | ✅ | Recharts, 30 gün, 7d/30d % değişim |
| İş Günü Hesaplayıcı | ✅ | Nager.Date, 30 günlük pencere |
| Ülke Karşılaştırma (2-5) | ✅ | Dinamik arama, paralel data fetch |
| Ticaret Hacmi Verileri | ✅ | UN Comtrade, sektör bazlı |
| PDF Rapor Çıktısı | ✅ | jsPDF, 4 bölüm |
| Dashboard | ✅ | 4 stat card, izlenen ülkeler, son uyarılar |
| DB Persistence | ✅ | PostgreSQL + Prisma 7 |
| Docker Setup | ✅ | 3 service, konfigüre edilebilir portlar |

### Faz 2 — v1.0: 🟡 ~65% Tamamlandı

| PRD Özellik | Durum | Detay |
|-------------|-------|-------|
| İhracat Aksiyon Kartı | ✅ | 6 kaynak → ödeme/sevkiyat/döviz/gümrük/risk önerisi |
| Sevkiyat Penceresi | ✅ | Hava + takvim + skor |
| Dashboard UI | ✅ | Tamamlandı |
| PayTR Ödeme Entegrasyonu | ✅ | Altyapı hazır (iframe token, callback, subscription) |
| Türkçe + İngilizce | 🟡 | UI Türkçe, i18n framework yok |

### Faz 3 — Büyüme: 🔴 ~25% Tamamlandı

| PRD Özellik | Durum | Detay |
|-------------|-------|-------|
| Ülke İzleme Modu | ✅ | Watch rules + alerts, CRUD |
| Push Uyarılar (Email) | 🟡 | Şablonlar var, **cron/worker YOK** — alert üretilmiyor |
| Haber Bazlı Kriz Uyarısı | ❌ | News API + sentiment yok |
| White-Label Rapor | ❌ | — |
| İhracatçı Birliği Entegrasyonu | ❌ | — |

---

## 3. Kritik Değerlendirme — Neden "Para Etmiyor"

### 3.1 Veri Ham ve Jenerik

Dashboard'da gösterilen GDP, nüfus, başkent gibi veriler Wikipedia seviyesinde. Bir ihracatçı bu bilgilere zaten sahip. **"Almanya GDP'si $4.2T"** bilgisi hiçbir ticari karar vermeye yetmiyor.

**Çözüm:** Verileri **karar noktası** formatında sunmak. "GDP $4.2T" yerine → "Almanya'nın ithalat talebi son 3 yılda %12 arttı — tekstil sektörü en yüksek büyüme."

### 3.2 Akıllılık Katmanı Yetersiz

Aksiyon Kartı'ndaki öneriler statik kurallarla üretiliyor:
- Risk < 3 → TT öner, Risk > 6 → LC öner
- Transit süreleri hardcoded (Almanya=5 gün)
- Gümrük tarifeleri bölge bazlı tahmin

Gerçek bir **analiz, trend tahmini, AI-powered insight** yok.

### 3.3 Alert Sistemi Ölü

Watch rule tanımlama UI'ı var ama **alert üreten hiçbir mekanizma yok**. Kullanıcı kural oluşturuyor, hiç bildirim almıyor. Bu, PRD'nin "Kuzey Yıldızı" metriği açısından ciddi bir sorun.

### 3.4 Rapor = PDF Export

Raporlar mevcut verilerin PDF'i. Derinlemesine analiz, trend karşılaştırması, benchmark, sektörel kırılım yok. "PDF indir" tek başına değer üretmiyor.

### 3.5 Türkiye'ye Özgü Veri Sıfır

- HS/GTIP kodu bazlı gümrük tarifeleri yok
- TÜİK ihracat istatistikleri yok
- Devlet teşviki hesaplayıcı yok
- Eximbank kredi programları bilgisi yok

### 3.6 Kullanıcı Verisi Girişi Yok

Platform sadece "oku" modunda. Kullanıcı kendi sevkiyatını, müşterisini, teklifini kaydedemez. **Günlük kullanım motivasyonu yok** — bir kere bakıp kapatılacak bir site.

---

## 4. PRD'nin "Kuzey Yıldızı" ile Uyum

PRD'nin Kuzey Yıldızı metriği: **"Haftalık Aktif Aksiyon Kartı Görüntülemesi"**

> Hedef: Aktif abone başına haftada 3+ aksiyon kartı görüntülemesi.

Mevcut durumda kullanıcının platforma **tekrar gelmesi için bir sebep yok**:
- Alert gelmiyor → "bir şey değişti" haberi yok
- Kendi verisi yok → "neredeydim" bağlamı yok
- Haftalık özet yok → hatırlatma yok

PRD'nin listelediği **retention hook'lar** ve durumları:

| Retention Hook | PRD Fazı | Durum |
|---------------|----------|-------|
| İzleme Modu | Faz 3 | ✅ UI var, **cron/worker YOK** |
| Haftalık Özet Email | Faz 3 | 🟡 Şablon var, **gönderim YOK** |
| Sezonsal Uyarılar | Faz 3 | ❌ |
| Takvim Entegrasyonu | Faz 2 | ❌ |
| Benchmark Verisi | Faz 4 | ❌ |

---

## 5. Önerilen Aksiyon Planı

### Faz 2 Tamamlama + Faz 3 Başlangıcı (Sprint 3)

PRD'nin Faz 2 ve Faz 3 öncelikleri ile değer üretme ihtiyacını birleştiren plan:

#### Sprint 3A — Alert Sistemi Canlandırma (PRD Faz 3 P0)

**Etki:** Kullanıcı platforma geri gelir (retention).

| İş | Detay |
|----|-------|
| Cron API route | `/api/cron/check-alerts` — watch rule'ları kontrol et, alert üret |
| Döviz kontrolü | Threshold aşımında otomatik alert + email |
| Tatil kontrolü | X gün içinde tatil varsa alert + email |
| Risk kontrolü | Risk skoru değişimi alert + email |
| Haftalık özet | `/api/cron/weekly-summary` — portföy digest emaili |

#### Sprint 3B — Seed Verisi & Demo Zenginleştirme

**Etki:** Platform dolu, canlı ve değerli görünür.

| İş | Detay |
|----|-------|
| 10+ watched country | Demo kullanıcıya Türkiye'nin top ihracat destinasyonları |
| 15+ gerçekçi alert | Farklı tip ve severity'de, tarihleri yayılmış |
| 5+ watch rule | Farklı threshold ve ülke kombinasyonları |
| 5+ rapor | Farklı tiplerde (country, comparison, currency) |
| Subscription detayları | Operasyon planı, aktif durum |

#### Sprint 3C — Veri Sunumunu İyileştirme

**Etki:** Mevcut veriyi "para eder" formatta gösterme.

| İş | Detay |
|----|-------|
| Dashboard insight kartları | "EUR/TRY son 7 günde %2.1 arttı" gibi dinamik insight'lar |
| Ülke profilinde trend göstergeleri | Oklar, renk kodları, "iyileşiyor/kötüleşiyor" etiketleri |
| Aksiyon kartı zenginleştirme | Daha detaylı gümrük, daha akıllı ödeme önerisi |
| Karşılaştırma sayfasında sıralama | "En düşük riskli", "En iyi kur" gibi sıralama seçenekleri |

---

## 6. PRD Uyumu Doğrulaması

Önerilen aksiyonların PRD maddeleriyle eşleşmesi:

| Önerilen Aksiyon | PRD Maddesi | PRD Öncelik |
|-----------------|-------------|-------------|
| Alert cron + email gönderimi | "Push Uyarılar" (Faz 3) | P0 |
| Haftalık özet email | "Haftalık Özet Email" retention hook | P0 |
| Daha zengin seed data | Demo kalitesi / first impression | — |
| Dashboard insight'lar | "Dashboard UI" zenginleştirme | P0 |
| Aksiyon kartı iyileştirme | "İhracat Aksiyon Kartı" (Faz 2) | P0 |

**Tüm öneriler PRD öncelikleriyle %100 uyumludur.**

---

## 7. Para Eden Değer = Aksiyon + Bildirim + Tekrar Kullanım

PRD'nin temel tezi: **"Maplecroft skor verir, TradeGate karar verir."**

Platform şu an "skor veriyor" ama "karar vermiyor." Para eden platformun 3 ayağı:

1. **Aksiyon** — "Ne yapmalıyım?" sorusuna somut cevap (aksiyon kartı iyileştirme)
2. **Bildirim** — "Bir şey değişti, dikkat et" proaktif uyarı (alert + email sistemi)
3. **Tekrar Kullanım** — Kullanıcının kendi verisini girmesi, günlük iş akışına girmesi (gelecek fazlar)

İlk ikisi mevcut altyapıyla hızla tamamlanabilir. Üçüncüsü daha uzun vadeli ama en büyük retention etkisine sahip.

---

*Rapor sonu. Sonraki adım: Sprint 3 geliştirmelerine başlama.*

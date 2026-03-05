# TradeGate Intelligence — Platform Kritik Raporu

**Tarih:** 4 Mart 2026
**Kapsam:** Tum ekranlar, API'ler, veri kaynaklari, UX akislari
**Amac:** "Bir firma bu platforma para oder mi?" sorusuna durustce cevap vermek

---

## 1. Guclu Yanlar

### 1.1 Veri Entegrasyonu
6 farkli API (ECB, World Bank, UN Comtrade, REST Countries, Nager.Date, Open-Meteo) tek platformda birlesiyor. Bir KOBI'nin bunlari tek tek arastirmasi saatler surer.

### 1.2 Pazar Uygunluk Skoru
7 bilesenli agirlikli skor algoritmasi:
- Pazar buyuklugu (%25)
- Risk (%20)
- Buyume trendi (%15)
- Rekabet yogunlugu (%15)
- Lojistik (%10)
- Ticaret kolayligi (%10)
- Doviz stabilitesi (%5)

Bu gercek bir entelektuel deger.

### 1.3 Aksiyon Kartlari
Sevkiyat penceresi, odeme onerisi, gumruk tahmini tek kartta. Karar vericiyi "ne yapayim?" sorusundan kurtariyor.

### 1.4 Karsilastirma Ekrani
5 ulkeyi yan yana kiyaslama, sektorel metriklerle birlikte cok degerli.

---

## 2. Zayif Yanlar (Kritik)

### 2.1 Gercek vs Tahmin Ayrimi Net Degil

| Veri | Gercek mi? | Sorun |
|------|-----------|-------|
| Doviz kurlari | Gercek (ECB) | - |
| Ekonomik gostergeler | Gercek (World Bank) | - |
| Ticaret verileri | Gercek (Comtrade) | 1-2 yil gecikme var |
| **Gumruk tarifeleri** | **Tahmin** | Bolgesel ortalama, gercek oran degil |
| **Transit sureleri** | **Hardcoded** | 14 ulke sabit sure, gercek rotalama yok |
| **Gerekli belgeler** | **Jenerik** | HS koduna ozel degil |
| **Hava durumu** | Gercek ama **25 ulke** | Cogu ulkede calismiyor |

### 2.2 Veri Derinligi Yetersiz
Pazar analizi "Almanya tekstilden $4.2B ithalat yapiyor" diyor ama:
- **Birim fiyat yok** — Ne kadara satiyorlar?
- **Kar marji bilgisi yok** — Bu pazarda para kazanilir mi?
- **Buyume segmenti yok** — Kadin giyim mi, denim mi, cocuk mu buyuyor?
- **Alici profili yok** — Perakende mi, toptanci mi, online mi?

### 2.3 Is Akisi Eksik
Platform arastirma araci olarak iyi ama is takibi yok:
- Teklif gonderme/takip yok
- Alici iletisim kaydi yok
- Feedback dongusu yok
- Otomatik uyari sistemi calismiyor

### 2.4 Kisisellestirme Sig
Sektor secimi sadece HS kodunu belirliyor:
- Firma buyuklugu, ciro, deneyim bilgisi aliniyor ama **hicbir yerde kullanilmiyor**
- "Yeni ihracatciya basit oneriler, deneyimliye detayli analiz" farklilasması yok

### 2.5 Dashboard Zayif
- Izlenen ulkeler listesi duz bir tablo
- "En iyi firsat", "bu hafta dikkat et", "acil aksiyon" gibi proaktif bilgi yok
- Insight'lar sadece 4 tane ve cogu yuzeysel

---

## 3. Fiyatlandirma Degerlendirmesi

| Plan | Fiyat | Deger Karsiligi |
|------|-------|----------------|
| Kesif (₺1,500/ay) | ~$45 | **Odenmez** — 3 ulke siniri + temel veriler Google'dan bulunabilir |
| Operasyon (₺4,500/ay) | ~$135 | **Zar zor oder** — Sektorel analiz degerli ama derinlik eksik |
| Kurumsal (₺12,000/ay) | ~$360 | **Odemez** — API erisimi, white-label rapor gibi vaatler henuz yok |

**Neden?** Bir KOBI patronu sorar: "Bu platformdan aldigim bilgiyle bir ihracat karari verdim, ne kadar para kazandim veya kaybetmekten kurtuldum?" Bu soruya somut cevap veremiyoruz.

---

## 4. Ekran Bazli Detayli Analiz

### 4.1 Dashboard
- **Gercek veri:** Doviz kurlari (ECB), risk skorlari (World Bank), tatiller (Nager.Date)
- **Zayif:** Sadece ilk 3 ulkenin tatili isleniyor, insight'lar yuzeysel
- **Eksik:** Proaktif oneriler, haftalik aksiyonlar

### 4.2 Ulke Detay Sayfasi (6 sekme)
- **Genel:** REST Countries verisi — nufus, baskent, para birimi
- **Pazar:** UN Comtrade sektorel veri — talep, Turkiye payi, rakipler, trend
- **Ekonomi:** World Bank — GDP, enflasyon, issizlik, LPI, risk
- **Doviz:** Frankfurter — 30 gunluk trend grafigi
- **Takvim:** Nager.Date — tatiller + is gunu hesaplama
- **Sevkiyat:** Open-Meteo — hava durumu + pencere (sadece 25 ulke)

### 4.3 Aksiyon Karti
- **Gercek:** Risk degerlendirmesi, odeme onerisi, doviz stratejisi
- **Tahmin:** Transit sureleri (hardcoded), gumruk tarifeleri (bolgesel ortalama)
- **Eksik:** Alici kredi riski, gercek lojistik rotalama

### 4.4 Karsilastirma
- **Guclu:** 5 ulke yan yana, sektorel metrikler dahil
- **Zayif:** Varsayilan ulkeler hardcoded, karsilastirma kaydetme yok

### 4.5 Raporlar
- **Tipler:** Ulke Analiz, Pazar Giris, Doviz Trend
- **Zayif:** PDF layout temel (jsPDF), versiyon takibi yok, zamanlanmis rapor yok

### 4.6 Ayarlar
- **Tam:** Profil, sektor, abonelik, bildirim tercihleri
- **Eksik:** Hesap silme butonu calismiyor, HS kodu-sektor uyum validasyonu yok

---

## 5. Veri Kaynagi Tazeligi

| Kaynak | Tazelik | Cache | Guvenilirlik |
|--------|---------|-------|-------------|
| Frankfurter (ECB) | Gunluk | 1 saat | %95+ |
| World Bank | Yillik | 24 saat | %95+ |
| REST Countries | Aylik | 24 saat | %99 |
| Nager.Date | Yillik | 1 hafta | %90 |
| UN Comtrade | 1-2 yil gecikme | 1 hafta | %85 |
| Open-Meteo | Saatlik | 1 saat | %80 |

---

## 6. Aksiyon Plani (Oncelik Sirasi)

### Tier 1 — Para Odeme Sebebi Yaratacak
1. **Gercek tarife veritabani** — WTO/WCO veya Turk Gumruk verisi entegre et
2. **Alici/pazar segmentasyonu** — HS 4-6 haneli seviyede alt kategori analizi
3. **Akilli uyari sistemi** — "EUR/TRY 40'i gecerse bildir", "Almanya risk skoru yukselirse uyar"
4. **Proaktif dashboard** — "Bu hafta yapman gerekenler", "Kacirma: X pazari %15 buyudu"

### Tier 2 — Odeme Surdurulebilirligi
5. Ihracat belge sablonlari (Proforma fatura, ATR, EUR.1)
6. Gercek lojistik verisi (API ile transit suresi, kargo maliyeti)
7. Alici kredi riski (Coface/Atradius entegrasyonu)

### Tier 3 — Kurumsal Deger
8. Deal tracking (teklif → muzakere → sevkiyat → odeme)
9. Coklu kullanici + rol yonetimi
10. ERP/muhasebe entegrasyonu

---

## 7. Sonuc

**Su haliyle bir firma buna para oder mi?** Durst cevap: **Muhtemelen hayir.**

- Arastirma araci olarak: **8/10**
- Icra destegi olarak: **5/10**
- Surekli kullanim icin: **3/10**

Platform "bilgi" sunuyor ama "bilgiyle ne yapacagini" soylemiyor. Para odeme sebebi: **"Bu bilgiyi ben bulamam"** veya **"Bu bilgi bana para kazandirir."** Su an ikisi de zayif.

**AMA** — temel mimari cok saglam. 6 API entegrasyonu, sektorel skor algoritmasi, aksiyon karti mantigi dogru. Tier 1'deki 4 ozellik eklenirse, Operasyon plani (₺4,500) icin odeme yapacak firma bulunur.

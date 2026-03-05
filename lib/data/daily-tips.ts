export interface DailyTip {
  id: number;
  category: "belge" | "doviz" | "lojistik" | "pazar" | "hukuk" | "finans" | "dijital";
  title: string;
  content: string;
  icon: string;
}

export const DAILY_TIPS: DailyTip[] = [
  // ─── BELGE (12 tips) ───────────────────────────────────────────────
  {
    id: 1,
    category: "belge",
    title: "A.TR Dolaşım Belgesi Ne Zaman Gerekli?",
    content:
      "AB ülkelerine yapılan ihracatta gümrük vergisi muafiyetinden yararlanmak için A.TR belgesi düzenlenmesi zorunludur. Belge, ticaret odası veya gümrük müşaviriniz aracılığıyla alınabilir.",
    icon: "FileText",
  },
  {
    id: 2,
    category: "belge",
    title: "Menşe Şahadetnamesi Doğru Doldurma",
    content:
      "Menşe şahadetnamesindeki ürün tanımı, fatura ve konşimentodaki tanımla birebir eşleşmelidir. Küçük farklılıklar bile gümrükte gecikmeye neden olabilir.",
    icon: "FileText",
  },
  {
    id: 3,
    category: "belge",
    title: "EUR.1 Belgesi ile Tercihli Tarife",
    content:
      "Serbest ticaret anlaşması olan ülkelere ihracatta EUR.1 belgesi kullanarak alıcınıza indirimli gümrük vergisi avantajı sağlayabilirsiniz.",
    icon: "FileText",
  },
  {
    id: 4,
    category: "belge",
    title: "Konşimento Türlerini Bilin",
    content:
      "Deniz konşimentosu (B/L), havayolu konşimentosu (AWB) ve karayolu taşıma belgesi (CMR) farklı taşıma modlarına göre düzenlenir. Yanlış belge tipi sevkiyatınızı durdurabilir.",
    icon: "FileText",
  },
  {
    id: 5,
    category: "belge",
    title: "Proforma Faturada Olması Gerekenler",
    content:
      "Proforma faturanızda Incoterm, ödeme vadesi, teslim süresi ve malın GTİP kodunu mutlaka belirtin. Bu, alıcının gümrük işlemlerini hızlandırır.",
    icon: "FileText",
  },
  {
    id: 6,
    category: "belge",
    title: "Çeki Listesi Hazırlamayı Unutmayın",
    content:
      "Her sevkiyatta koli bazında ağırlık ve ölçüleri gösteren çeki listesi hazırlayın. Gümrüklerde kontrol sürecini önemli ölçüde kısaltır.",
    icon: "FileText",
  },
  {
    id: 7,
    category: "belge",
    title: "ATR Belgesinde Süre Sınırı",
    content:
      "A.TR belgesi düzenlenme tarihinden itibaren 4 ay içinde kullanılmalıdır. Süre aşımında belge geçerliliğini yitirir ve yeniden düzenlenmesi gerekir.",
    icon: "FileText",
  },
  {
    id: 8,
    category: "belge",
    title: "Gümrük Beyannamesi Kontrol Listesi",
    content:
      "Gümrük beyannamesini onaylamadan önce GTİP kodu, kıymet beyanı ve menşe bilgisini mutlaka çapraz kontrol edin. Hatalar cezai işlem doğurabilir.",
    icon: "FileText",
  },
  {
    id: 9,
    category: "belge",
    title: "Sağlık Sertifikası Gereken Ürünler",
    content:
      "Gıda, kozmetik ve tarım ürünlerinde hedef ülkenin talep ettiği sağlık/hijyen sertifikasını önceden öğrenin. Eksik sertifika malın imhasına yol açabilir.",
    icon: "FileText",
  },
  {
    id: 10,
    category: "belge",
    title: "Belgeleri Dijital Arşivleyin",
    content:
      "Tüm ihracat belgelerinizi tarih ve sevkiyat numarasına göre dijital ortamda arşivleyin. Olası denetimlerde 5 yıl geriye dönük belge ibraz etmeniz gerekebilir.",
    icon: "FileText",
  },
  {
    id: 11,
    category: "belge",
    title: "Form A Belgesi ile GSP Avantajı",
    content:
      "Gelişmekte olan ülkeler kapsamında GSP sistemiyle ihracat yapıyorsanız Form A belgesi düzenleyerek alıcınıza tercihli tarife imkanı sunabilirsiniz.",
    icon: "FileText",
  },
  {
    id: 12,
    category: "belge",
    title: "CE İşareti Zorunluluğu",
    content:
      "AB pazarına girecek elektrikli cihaz, makine ve oyuncak gibi ürünlerde CE uygunluk işareti zorunludur. İşaretsiz ürünler gümrükten geçemez.",
    icon: "FileText",
  },

  // ─── DÖVİZ (12 tips) ──────────────────────────────────────────────
  {
    id: 13,
    category: "doviz",
    title: "Forward Kontratla Kurdan Korunun",
    content:
      "Vadeli ihracat bedellerinizi forward kontratla sabitleyin. 3-6 aylık forward anlaşmaları, ani kur dalgalanmalarından kâr marjınızı korur.",
    icon: "TrendingUp",
  },
  {
    id: 14,
    category: "doviz",
    title: "Opsiyon Sözleşmesiyle Esneklik",
    content:
      "Döviz opsiyonu satın alarak belirli bir kurdan satış hakkı elde edersiniz. Kur lehinize dönerse opsiyonu kullanmaz, piyasa kurundan işlem yaparsınız.",
    icon: "TrendingUp",
  },
  {
    id: 15,
    category: "doviz",
    title: "Döviz Pozisyonunuzu Günlük Takip Edin",
    content:
      "Açık döviz pozisyonunuzu her gün güncelleyin. Alacak ve borçlarınızı döviz bazında netleştirerek doğal hedge stratejisi uygulayabilirsiniz.",
    icon: "TrendingUp",
  },
  {
    id: 16,
    category: "doviz",
    title: "Akreditifle Ödeme Güvencesi",
    content:
      "İlk kez çalıştığınız alıcılardan gayrikabili rücu akreditif talep edin. Banka güvencesiyle ödeme riski minimuma iner.",
    icon: "TrendingUp",
  },
  {
    id: 17,
    category: "doviz",
    title: "Vesaik Mukabili Ödeme Koşulları",
    content:
      "Vesaik mukabilinde belgeler banka aracılığıyla alıcıya iletilir. Alıcı ödeme yapmadan belgelere erişemez; akreditiften daha düşük maliyetlidir.",
    icon: "TrendingUp",
  },
  {
    id: 18,
    category: "doviz",
    title: "Çoklu Döviz ile Riski Dağıtın",
    content:
      "Tüm ihracat bedellerinizi tek bir döviz cinsinden almak yerine EUR, USD ve GBP gibi farklı para birimlerine yayarak kur riskini dağıtın.",
    icon: "TrendingUp",
  },
  {
    id: 19,
    category: "doviz",
    title: "TCMB Döviz Alım İhalelerini İzleyin",
    content:
      "TCMB'nin döviz müdahale ve ihale takvimini takip edin. Büyük hacimli alım-satım ihaleleri kısa vadede kur üzerinde belirgin etki yaratır.",
    icon: "TrendingUp",
  },
  {
    id: 20,
    category: "doviz",
    title: "Peşin Döviz Avantajı",
    content:
      "Alıcıdan peşin döviz tahsilatı yapabiliyorsanız, peşin döviz kredisi faizi genellikle TL kredi faizinden düşüktür; finansman maliyetinizi azaltır.",
    icon: "TrendingUp",
  },
  {
    id: 21,
    category: "doviz",
    title: "Kur Farklılığını Fiyata Yansıtın",
    content:
      "Teklif verirken kur değişim marjını fiyata dahil edin. Minimum %2-3 kur tamponu bırakmak, ani hareketlerde zarar etmenizi önler.",
    icon: "TrendingUp",
  },
  {
    id: 22,
    category: "doviz",
    title: "Döviz Hesabında Biriktirme Stratejisi",
    content:
      "İhracat bedellerinizi hemen TL'ye çevirmek yerine döviz hesabında tutarak ithalat ödemelerinizde doğal hedge oluşturabilirsiniz.",
    icon: "TrendingUp",
  },
  {
    id: 23,
    category: "doviz",
    title: "Kambiyo Mevzuatına Dikkat",
    content:
      "İhracat bedelinin 180 gün içinde yurda getirilmesi zorunludur. Süre aşımında kambiyo müfettişlerince cezai işlem uygulanabilir.",
    icon: "TrendingUp",
  },
  {
    id: 24,
    category: "doviz",
    title: "Swap İşlemiyle Vade Uyumu",
    content:
      "Döviz alacağınız ile borcunuzun vadeleri farklıysa swap işlemi kullanarak vade uyumsuzluğunu giderin ve gereksiz kur riskinden kaçının.",
    icon: "TrendingUp",
  },

  // ─── LOJİSTİK (12 tips) ────────────────────────────────────────────
  {
    id: 25,
    category: "lojistik",
    title: "Konteyner Tipi Seçimi",
    content:
      "20'lik konteyner (TEU) yaklaşık 28 m³, 40'lık (FEU) yaklaşık 58 m³ kapasiteye sahiptir. Ürün hacminize uygun konteyner seçerek navlun maliyetini optimize edin.",
    icon: "Truck",
  },
  {
    id: 26,
    category: "lojistik",
    title: "Incoterms 2020 Kurallarını Bilin",
    content:
      "FOB'da risk gemiye yüklenince, CIF'te varış limanında alıcıya geçer. Yanlış Incoterm seçimi sigorta ve sorumluluk açığına neden olur.",
    icon: "Truck",
  },
  {
    id: 27,
    category: "lojistik",
    title: "Grupaj Sevkiyatla Maliyet Düşürün",
    content:
      "Tam konteyner dolduramadığınız sevkiyatlarda grupaj (LCL) kullanın. Konteyneri diğer ihracatçılarla paylaşarak navlun maliyetini %40-60 azaltabilirsiniz.",
    icon: "Truck",
  },
  {
    id: 28,
    category: "lojistik",
    title: "Sigorta Poliçesi Zorunluluğu",
    content:
      "CIF teslimde nakliyat sigortası ihracatçının sorumluluğundadır. All-risk poliçe ile yükleme, taşıma ve boşaltma sırasındaki tüm riskleri kapsamına alın.",
    icon: "Truck",
  },
  {
    id: 29,
    category: "lojistik",
    title: "Konteyner Takip Sistemleri",
    content:
      "Armatör firmanın online takip sistemini kullanarak konteynerinizin anlık konumunu izleyin. Gecikmeleri önceden tespit ederek alıcınızı bilgilendirin.",
    icon: "Truck",
  },
  {
    id: 30,
    category: "lojistik",
    title: "Liman Ardiye Ücretlerinden Kaçının",
    content:
      "Malınız limanda bekledikçe ardiye ücreti işler. Gümrük belgelerinizi sevkiyattan önce hazırlayarak limandaki bekleme süresini minimize edin.",
    icon: "Truck",
  },
  {
    id: 31,
    category: "lojistik",
    title: "Soğuk Zincir Lojistiği",
    content:
      "Gıda ve ilaç ihracatında reefer konteyner kullanın. Sıcaklık kaydedici (data logger) yerleştirerek soğuk zincir kırılmasını belgeleyebilirsiniz.",
    icon: "Truck",
  },
  {
    id: 32,
    category: "lojistik",
    title: "Ambalajlama Standartları",
    content:
      "ISPM-15 standardına uygun ahşap ambalaj kullanın. Fumigasyon damgası olmayan ahşap paletler birçok ülkede geri çevrilir.",
    icon: "Truck",
  },
  {
    id: 33,
    category: "lojistik",
    title: "Multimodal Taşımacılık Avantajı",
    content:
      "Deniz + demiryolu kombinasyonu ile Orta Asya pazarlarına ulaşım süresini kısaltın. Bakü-Tiflis-Kars hattı Türk ihracatçılar için stratejik bir güzergahtır.",
    icon: "Truck",
  },
  {
    id: 34,
    category: "lojistik",
    title: "Demuraj Ücretlerinden Korunun",
    content:
      "Konteynerin limanda izin verilen sürede (genelde 7-14 gün) boşaltılmaması durumunda demuraj ücreti ödenir. Gümrükleme sürecinizi hızlandırarak bu maliyetten kaçının.",
    icon: "Truck",
  },
  {
    id: 35,
    category: "lojistik",
    title: "Ro-Ro ile Araç ve Makine Taşıma",
    content:
      "Tekerlekli araç ve iş makinesi ihracatında Ro-Ro gemileri kullanmak konteyner taşımacılığına göre hem daha ekonomik hem de daha hızlıdır.",
    icon: "Truck",
  },
  {
    id: 36,
    category: "lojistik",
    title: "Navlun Tekliflerini Karşılaştırın",
    content:
      "En az 3 farklı forwarder'dan navlun teklifi alın. Sadece fiyata değil, transit süre, aktarma sayısı ve ek masraflara da dikkat edin.",
    icon: "Truck",
  },

  // ─── PAZAR (12 tips) ───────────────────────────────────────────────
  {
    id: 37,
    category: "pazar",
    title: "Hedef Pazar Araştırmasına Başlayın",
    content:
      "UN Comtrade ve Trade Map üzerinden hedef ülkenin ürün bazlı ithalat verilerini inceleyin. Hangi ülkelerden ne kadar alım yaptığını görerek rekabet avantajınızı belirleyin.",
    icon: "Globe",
  },
  {
    id: 38,
    category: "pazar",
    title: "Rakip Analizi Yapın",
    content:
      "Hedef pazardaki yerel ve uluslararası rakiplerin fiyat, kalite ve dağıtım kanallarını analiz edin. Farklılaşma noktanızı bu verilerle belirleyin.",
    icon: "Globe",
  },
  {
    id: 39,
    category: "pazar",
    title: "İhracat Fiyatlandırma Stratejisi",
    content:
      "İhracat fiyatınızı belirlerken üretim maliyeti, navlun, sigorta, gümrük ve kâr marjını ayrı ayrı hesaplayın. Pazar fiyatıyla karşılaştırarak rekabetçi konumunuzu test edin.",
    icon: "Globe",
  },
  {
    id: 40,
    category: "pazar",
    title: "Uluslararası Fuarlara Katılın",
    content:
      "Sektörünüzle ilgili uluslararası fuarlara katılarak potansiyel alıcılarla yüz yüze görüşün. Ticaret Bakanlığı'nın fuar desteklerinden faydalanabilirsiniz.",
    icon: "Globe",
  },
  {
    id: 41,
    category: "pazar",
    title: "Ticaret Müşavirliklerinden Destek Alın",
    content:
      "Hedef ülkedeki T.C. Ticaret Müşavirliği'nden pazar raporu ve alıcı listesi talep edin. Bu hizmet Türk ihracatçılar için ücretsizdir.",
    icon: "Globe",
  },
  {
    id: 42,
    category: "pazar",
    title: "B2B Platformlarında Profil Oluşturun",
    content:
      "Alibaba, TurkishExporter ve TradeKey gibi B2B platformlarında firma profilinizi güncel tutun. Ürün görselleri ve sertifikalarınızı mutlaka yükleyin.",
    icon: "Globe",
  },
  {
    id: 43,
    category: "pazar",
    title: "Numune Gönderimini Aksatmayın",
    content:
      "Potansiyel alıcının numune talebine 48 saat içinde yanıt verin. Hızlı numune gönderimi güvenilirlik algısını güçlendirir ve satış dönüşümünü artırır.",
    icon: "Globe",
  },
  {
    id: 44,
    category: "pazar",
    title: "Yerelleştirme Şart",
    content:
      "Ürün etiketleri, kullanım kılavuzu ve ambalajı hedef ülkenin diline çevirin. Yerelleştirilmemiş ürünler rafta kalır.",
    icon: "Globe",
  },
  {
    id: 45,
    category: "pazar",
    title: "İhracatçı Birlikleri Üyeliği",
    content:
      "Sektörel ihracatçı birliğine üye olarak güncel pazar bilgilerine, alıcı eşleştirme hizmetlerine ve devlet desteklerine erişim sağlayın.",
    icon: "Globe",
  },
  {
    id: 46,
    category: "pazar",
    title: "Kültürel Farklılıklara Dikkat",
    content:
      "Ortadoğu pazarlarında kişisel ilişkiler, Avrupa'da ise profesyonel süreçler ön plandadır. İş görüşmelerinizi hedef pazarın kültürel normlarına göre planlayın.",
    icon: "Globe",
  },
  {
    id: 47,
    category: "pazar",
    title: "Referans Müşteri Gücünü Kullanın",
    content:
      "Mevcut ihracat müşterilerinizden referans mektubu alın. Yeni alıcılar için güçlü bir güven unsuru oluşturur.",
    icon: "Globe",
  },
  {
    id: 48,
    category: "pazar",
    title: "Özel Etiket (Private Label) Fırsatı",
    content:
      "Alıcının markasıyla üretim yaparak (private label) yeni pazarlara daha kolay giriş sağlayabilirsiniz. Avrupa perakende zincirleri bu modeli tercih eder.",
    icon: "Globe",
  },

  // ─── HUKUK (8 tips) ────────────────────────────────────────────────
  {
    id: 49,
    category: "hukuk",
    title: "İhracat Sözleşmesini Yazılı Yapın",
    content:
      "Sözlü anlaşmalarla ihracat yapmayın. Ödeme koşulları, teslim şekli, cezai şartlar ve uyuşmazlık mahkemesini içeren yazılı sözleşme hazırlayın.",
    icon: "Scale",
  },
  {
    id: 50,
    category: "hukuk",
    title: "Tahkim Şartı Ekleyin",
    content:
      "Uluslararası sözleşmelerinize ICC tahkim şartı ekleyin. Tahkim, mahkeme sürecine göre daha hızlı ve uygulanabilir sonuç verir.",
    icon: "Scale",
  },
  {
    id: 51,
    category: "hukuk",
    title: "Fikri Mülkiyet Haklarınızı Koruyun",
    content:
      "Marka ve patent tescilini sadece Türkiye'de değil, ihracat yaptığınız ülkelerde de yaptırın. Tescilsiz pazarlarda taklitle karşılaşma riski yüksektir.",
    icon: "Scale",
  },
  {
    id: 52,
    category: "hukuk",
    title: "Ambargo ve Yaptırım Listelerini Kontrol Edin",
    content:
      "Sevkiyat öncesinde alıcı firma ve ülke bazında BM, AB ve OFAC yaptırım listelerini kontrol edin. Listelere aykırı işlem ağır cezalar doğurur.",
    icon: "Scale",
  },
  {
    id: 53,
    category: "hukuk",
    title: "Çift Kullanımlı Ürün Denetimi",
    content:
      "Askeri ve sivil amaçla kullanılabilen ürünlerde (dual-use) ihracat izni gereklidir. Ticaret Bakanlığı'ndan ön izin almadan sevkiyat yapmayın.",
    icon: "Scale",
  },
  {
    id: 54,
    category: "hukuk",
    title: "GDPR ve Veri Koruma Uyumu",
    content:
      "AB ülkelerine ihracatta müşteri verilerini GDPR kapsamında işleyin. Veri ihlali durumunda ciddi para cezalarıyla karşılaşabilirsiniz.",
    icon: "Scale",
  },
  {
    id: 55,
    category: "hukuk",
    title: "Uygulanacak Hukuk Seçimi",
    content:
      "Sözleşmede uygulanacak hukuku açıkça belirtin. CISG (Viyana Sözleşmesi) uluslararası mal satışlarında yaygın olarak tercih edilen tarafsız bir çerçevedir.",
    icon: "Scale",
  },
  {
    id: 56,
    category: "hukuk",
    title: "Force Majeure Maddesi",
    content:
      "Sözleşmenize salgın, doğal afet ve savaş gibi mücbir sebep hallerini kapsayan force majeure maddesi eklemeyi unutmayın.",
    icon: "Scale",
  },

  // ─── FİNANS (10 tips) ──────────────────────────────────────────────
  {
    id: 57,
    category: "finans",
    title: "Türk Eximbank Kredi İmkanları",
    content:
      "Eximbank'ın sevk öncesi ve sevk sonrası ihracat kredileri piyasa faizinin altında oranlar sunar. Yıllık ihracat taahhüdünüzü belirleyerek başvuru yapabilirsiniz.",
    icon: "Banknote",
  },
  {
    id: 58,
    category: "finans",
    title: "İhracat Kredi Sigortası (Turk Eximbank)",
    content:
      "Alıcının ödeme yapmaması riskine karşı Eximbank kredi sigortası yaptırın. Sigorta, alacağınızın %90'ına kadar teminat sağlar.",
    icon: "Banknote",
  },
  {
    id: 59,
    category: "finans",
    title: "KDV İadesi Sürecini Hızlandırın",
    content:
      "İhracatta KDV iadesi almak için gümrük beyannamesi, fatura ve döviz alım belgelerinizi eksiksiz hazırlayın. YMM raporu ile iade süreci hızlanır.",
    icon: "Banknote",
  },
  {
    id: 60,
    category: "finans",
    title: "Ticaret Bakanlığı Pazar Araştırma Desteği",
    content:
      "Yurt dışı pazar araştırma giderlerinizin %70'ine kadar devlet desteği alabilirsiniz. Başvuruyu seyahat öncesinde yapmanız gerekir.",
    icon: "Banknote",
  },
  {
    id: 61,
    category: "finans",
    title: "KOSGEB İhracat Destekleri",
    content:
      "KOSGEB'in ihracata yönelik destek programlarından fuar katılımı, belgelendirme ve danışmanlık hizmetleri için hibe alabilirsiniz.",
    icon: "Banknote",
  },
  {
    id: 62,
    category: "finans",
    title: "Navlun Maliyeti Optimizasyonu",
    content:
      "Yıllık sevkiyat hacminize göre armatör veya forwarder ile yıllık navlun anlaşması yaparak spot fiyatlara göre %15-25 tasarruf sağlayabilirsiniz.",
    icon: "Banknote",
  },
  {
    id: 63,
    category: "finans",
    title: "Faktoring ile Nakit Akışını Düzenleyin",
    content:
      "Vadeli ihracat alacaklarınızı faktoring şirketine devrederek anında nakit elde edin. Uluslararası faktoring ile alıcı riski de transfer edilebilir.",
    icon: "Banknote",
  },
  {
    id: 64,
    category: "finans",
    title: "Forfaiting ile Uzun Vadeli Alacak Yönetimi",
    content:
      "Sermaye malı ihracatında 1-7 yıl vadeli alacaklarınızı forfaiting ile iskonto ettirerek ödeme riskini tamamen bankaya devredebilirsiniz.",
    icon: "Banknote",
  },
  {
    id: 65,
    category: "finans",
    title: "Maliyet Muhasebesi Şart",
    content:
      "Her ihracat partisi için birim maliyet tablosu hazırlayın: hammadde, işçilik, ambalaj, navlun ve sigorta kalemlerini ayrı ayrı izleyin.",
    icon: "Banknote",
  },
  {
    id: 66,
    category: "finans",
    title: "DFİF (Destekleme ve Fiyat İstikrar Fonu)",
    content:
      "Bazı tarım ürünlerinde DFİF primi kesintisi uygulanır. İhraç edeceğiniz ürünün DFİF kapsamında olup olmadığını gümrük müşavirinize danışarak öğrenin.",
    icon: "Banknote",
  },

  // ─── DİJİTAL (8 tips) ──────────────────────────────────────────────
  {
    id: 67,
    category: "dijital",
    title: "E-İhracata Amazon ile Başlayın",
    content:
      "Amazon FBA programıyla ürünlerinizi Amazon depolarına gönderin, lojistik ve müşteri hizmetlerini Amazon'a bırakın. ABD ve AB pazarına hızlıca açılabilirsiniz.",
    icon: "Laptop",
  },
  {
    id: 68,
    category: "dijital",
    title: "Etsy ile Niş Ürün İhracatı",
    content:
      "El yapımı, vintage ve özgün tasarım ürünlerinizi Etsy üzerinden global pazara sunun. Türk el sanatları ve doğal ürünler yüksek talep görüyor.",
    icon: "Laptop",
  },
  {
    id: 69,
    category: "dijital",
    title: "LinkedIn ile B2B Alıcı Bulma",
    content:
      "LinkedIn'de hedef sektör ve ülkeye göre satın alma müdürlerini filtreleyerek doğrudan iletişim kurun. Kişiselleştirilmiş mesajlar yanıt oranını 3 kat artırır.",
    icon: "Laptop",
  },
  {
    id: 70,
    category: "dijital",
    title: "Google Ads ile Uluslararası Görünürlük",
    content:
      "Hedef ülkenin dilinde Google Ads kampanyaları oluşturun. Ürün bazlı anahtar kelimelerle doğrudan alıcı niyetindeki kullanıcılara ulaşın.",
    icon: "Laptop",
  },
  {
    id: 71,
    category: "dijital",
    title: "Çok Dilli Web Sitesi Oluşturun",
    content:
      "Kurumsal web sitenizi en az İngilizce, Arapça ve Rusça destekleyecek şekilde hazırlayın. Hedef pazar dili, güven ve dönüşüm oranını doğrudan etkiler.",
    icon: "Laptop",
  },
  {
    id: 72,
    category: "dijital",
    title: "E-Ticaret Altyapısında Ödeme Entegrasyonu",
    content:
      "Uluslararası satışlarda PayPal, Stripe ve yerel ödeme yöntemlerini entegre edin. Alıcının tercih ettiği ödeme yöntemini sunmak sepet terk oranını azaltır.",
    icon: "Laptop",
  },
  {
    id: 73,
    category: "dijital",
    title: "Dijital Fuarlara Katılın",
    content:
      "Fiziksel fuarlara ek olarak sanal fuar ve online B2B eşleştirme etkinliklerine katılarak seyahat maliyeti olmadan yeni alıcılarla tanışın.",
    icon: "Laptop",
  },
  {
    id: 74,
    category: "dijital",
    title: "SEO ile Organik Alıcı Trafiği",
    content:
      "Ürün sayfalarınızı hedef pazarın dilinde SEO uyumlu hazırlayın. 'Turkish manufacturer', 'supplier from Turkey' gibi anahtar kelimeler alıcı çeker.",
    icon: "Laptop",
  },
];

/** Get today's tip based on day of year */
export function getTodaysTip(): DailyTip {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return DAILY_TIPS[dayOfYear % DAILY_TIPS.length];
}

/** Get tips by category */
export function getTipsByCategory(category: DailyTip["category"]): DailyTip[] {
  return DAILY_TIPS.filter((t) => t.category === category);
}

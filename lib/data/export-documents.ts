// ---------------------------------------------------------------------------
// Export Documents — Turkish SME Export Document Reference
// Comprehensive list of documents required for Turkish exporters, with
// realistic descriptions, costs, and practical tips. All text in Turkish.
// ---------------------------------------------------------------------------

export interface ExportDocument {
  id: string;
  name: string;
  nameEn: string;
  category: "zorunlu" | "kosula_bagli" | "tavsiye";
  description: string;
  requiredFor: string[]; // regions or "*" for all
  tips: string[];
  fields: string[]; // key fields that must be filled
  whereToGet: string;
  estimatedTime: string;
  cost?: string;
  hsChapters?: string[]; // HS chapters that require this document
}

// ---------------------------------------------------------------------------
// Document Data
// ---------------------------------------------------------------------------

export const EXPORT_DOCUMENTS: ExportDocument[] = [
  // =======================================================================
  // ZORUNLU (Always Required)
  // =======================================================================

  {
    id: "proforma-fatura",
    name: "Proforma Fatura",
    nameEn: "Proforma Invoice",
    category: "zorunlu",
    description:
      "İhracat sürecinin ilk belgesidir. Alıcıya gönderilen ön teklif niteliğinde olup, malın cinsi, miktarı, birim fiyatı, teslim şekli (Incoterms) ve ödeme koşullarını içerir. Alıcının akreditif açması, ithalat izni alması veya ön ödeme yapması için zorunlu bir belgedir. Hukuki bağlayıcılığı yoktur ancak ticari güvenin temelini oluşturur.",
    requiredFor: ["*"],
    tips: [
      "Proforma faturada belirtilen Incoterms teslim şekli, navlun ve sigorta sorumluluğunu doğrudan etkiler; alıcıyla mutlaka önceden mutabık kalın.",
      "Geçerlilik süresi mutlaka belirtin (genellikle 15-30 gün); döviz kuru dalgalanmalarına karşı kendinizi koruyun.",
      "Proforma fatura ile ticari fatura arasındaki tutarlar farklı olursa gümrükte sorun yaşanabilir; mümkünse aynı tutarları kullanın.",
    ],
    fields: [
      "Satıcı unvanı ve adresi",
      "Alıcı unvanı ve adresi",
      "Proforma fatura numarası ve tarihi",
      "Mal cinsi ve GTİP (HS) kodu",
      "Miktar ve birim",
      "Birim fiyatı ve toplam tutar (döviz cinsi)",
      "Teslim şekli (Incoterms 2020)",
      "Ödeme koşulları",
      "Geçerlilik süresi",
      "Menşe ülke",
    ],
    whereToGet: "İhracatçı firma tarafından kendi antetli kağıdında düzenlenir.",
    estimatedTime: "Anında (firma bünyesinde hazırlanır)",
    cost: "Ücretsiz",
  },

  {
    id: "ticari-fatura",
    name: "Ticari Fatura (Commercial Invoice)",
    nameEn: "Commercial Invoice",
    category: "zorunlu",
    description:
      "İhracatta en temel belgedir ve gümrük beyannamesiyle birlikte sunulması zorunludur. Malın kesin satış bedelini, miktarını, niteliğini ve teslim koşullarını gösteren yasal belgedir. Alıcı ülkenin gümrüğünde vergi matrahının belirlenmesinde esas alınır. Türk Gümrük Mevzuatı ve UCP 600 kurallarına uygun olarak düzenlenmelidir.",
    requiredFor: ["*"],
    tips: [
      "Fatura üzerindeki GTİP kodlarını doğru yazın; yanlış kod, alıcı ülkede ek vergi veya ithalat yasağına neden olabilir.",
      "Akreditifli işlemlerde fatura, akreditif şartlarıyla birebir uyumlu olmalıdır; en küçük farklılık bile rezerv (discrepancy) sebebidir.",
      "Her sayfayı imzalayın ve kaşeleyin; bazı ülkeler (özellikle Orta Doğu) noter veya konsolosluk tasdiki de isteyebilir.",
    ],
    fields: [
      "Satıcı unvanı, adresi, vergi numarası",
      "Alıcı unvanı, adresi, vergi numarası",
      "Fatura numarası ve tarihi",
      "Sipariş veya sözleşme referans numarası",
      "Malın cinsi, GTİP kodu, markası",
      "Miktar, birim fiyat, toplam tutar",
      "Döviz cinsi",
      "Teslim şekli (Incoterms 2020)",
      "Ödeme şekli ve vadesi",
      "Menşe ülke: Türkiye",
      "Paket adedi ve ağırlık bilgileri",
    ],
    whereToGet: "İhracatçı firma tarafından düzenlenir. Gerektiğinde Ticaret Odası veya noter onayı alınır.",
    estimatedTime: "Anında (firma bünyesinde hazırlanır)",
    cost: "Ücretsiz (noter/konsolosluk onayı gerekirse 500-2.000 TL arası ek maliyet)",
  },

  {
    id: "ceki-listesi",
    name: "Çeki Listesi (Packing List)",
    nameEn: "Packing List",
    category: "zorunlu",
    description:
      "Sevkiyattaki her bir kolinin içeriğini, ağırlığını ve boyutlarını detaylı şekilde gösteren belgedir. Gümrük muayenesinde, depolama planlamasında ve alıcının mal kabulünde kullanılır. Ticari faturayı tamamlayıcı niteliktedir ve fatura bilgileriyle uyumlu olması gerekir. Özellikle konteyner yüklemelerinde doğru çeki listesi, hasarsız teslimatın anahtarıdır.",
    requiredFor: ["*"],
    tips: [
      "Her koliye sıra numarası verin ve çeki listesiyle eşleştirin; gümrük muayenesinde kolaylık sağlar.",
      "Net ağırlık ve brüt ağırlığı ayrı ayrı belirtin; bazı ülkeler vergilendirmede net ağırlığı esas alır.",
      "Paletli yüklemelerde palet boyutlarını ve istif planını da ekleyin; konteyner optimizasyonunda faydalı olur.",
    ],
    fields: [
      "Satıcı ve alıcı bilgileri",
      "Fatura numarası referansı",
      "Koli/paket sıra numarası",
      "Her kolinin içeriği ve miktarı",
      "Net ağırlık (kg)",
      "Brüt ağırlık (kg)",
      "Koli boyutları (en x boy x yükseklik cm)",
      "Toplam koli adedi",
      "Toplam hacim (m³)",
      "Konteyner numarası (varsa)",
    ],
    whereToGet: "İhracatçı firma tarafından düzenlenir.",
    estimatedTime: "Anında (firma bünyesinde hazırlanır)",
    cost: "Ücretsiz",
  },

  {
    id: "tasima-belgesi",
    name: "Konşimento / CMR / AWB (Taşıma Belgesi)",
    nameEn: "Bill of Lading / CMR / Air Waybill",
    category: "zorunlu",
    description:
      "Malın taşıyıcıya teslim edildiğini ve varış noktasına taşınacağını belgeleyen yasal dokümandır. Denizyolunda Konşimento (B/L), karayolunda CMR belgesi, havayolunda ise Havayolu Taşıma Senedi (AWB) kullanılır. Konşimento aynı zamanda mal üzerinde mülkiyet hakkı sağlayan kıymetli bir evraktır. Akreditifli işlemlerde bankanın en çok dikkat ettiği belgedir.",
    requiredFor: ["*"],
    tips: [
      "Konşimentoda 'Clean on Board' ibaresi olmasına dikkat edin; 'Dirty B/L' (hasarlı yükleme kaydı) bankada rezerv sebebidir.",
      "Akreditifli satışlarda konşimento tarihi, akreditif son yükleme tarihini geçmemelidir.",
      "CMR belgesi 3 nüsha düzenlenir: gönderici, taşıyıcı ve alıcı nüshası. Hasar durumunda kanıt niteliğindedir.",
    ],
    fields: [
      "Gönderici (Shipper) bilgileri",
      "Alıcı (Consignee) bilgileri",
      "Bildirim adresi (Notify Party)",
      "Yükleme limanı/noktası",
      "Varış limanı/noktası",
      "Mal cinsi ve tanımı",
      "Koli adedi ve ağırlık",
      "Konteyner numarası ve mühür numarası",
      "Navlun ödeme şekli (Prepaid/Collect)",
      "Yükleme tarihi (On Board Date)",
    ],
    whereToGet:
      "Denizyolu: Armatör veya acentesi tarafından düzenlenir. Karayolu: Taşıyıcı firma (CMR). Havayolu: Havayolu şirketi veya kargo acentesi (AWB).",
    estimatedTime: "Yükleme sonrası 1-3 iş günü",
    cost: "Konşimento: 100-300 USD (hat ve güzergaha göre değişir). CMR: 50-150 EUR. AWB: 50-200 USD.",
  },

  {
    id: "mense-sahadetnamesi",
    name: "Menşe Şahadetnamesi",
    nameEn: "Certificate of Origin",
    category: "zorunlu",
    description:
      "Malın Türkiye menşeli olduğunu resmi olarak kanıtlayan belgedir. Alıcı ülkenin gümrüğünde tercihli veya tercihsiz vergi oranlarının belirlenmesinde kullanılır. Türkiye Odalar ve Borsalar Birliği'ne (TOBB) bağlı ticaret odaları tarafından onaylanır. Bazı ülkeler (özellikle Körfez ülkeleri ve Afrika) bu belgeyi mutlaka ister; eksikliği halinde mallar gümrükte bekleyebilir.",
    requiredFor: ["*"],
    tips: [
      "Menşe beyanında 'wholly obtained' (tamamen elde edilen) veya 'substantially transformed' (esaslı dönüşüm) ayrımına dikkat edin.",
      "Bazı Arap ülkeleri ve Afrika ülkeleri, menşe şahadetnamesinin konsolosluk tasdikli olmasını şart koşar; önceden araştırın.",
      "A.TR veya EUR.1 belgesi bulunan sevkiyatlarda ayrıca menşe şahadetnamesi genellikle gerekmez, ancak alıcının talebiyle düzenlenebilir.",
    ],
    fields: [
      "İhracatçı firma unvanı ve adresi",
      "Alıcı firma unvanı ve adresi",
      "Malın tanımı ve GTİP kodu",
      "Koli adedi ve işaretleri",
      "Brüt ve net ağırlık",
      "Menşe ülke: Türkiye",
      "Varış ülkesi",
      "Fatura numarası ve tarihi",
      "Ticaret Odası onay tarihi ve numarası",
    ],
    whereToGet:
      "Bağlı olunan Ticaret ve Sanayi Odası (İTO, İSO, ATO, ETO vb.) veya TOBB Online Belge sistemi üzerinden başvuru yapılır.",
    estimatedTime: "1-2 iş günü (online başvuru ile aynı gün mümkün)",
    cost: "200-600 TL (oda ücret tarifesine göre değişir)",
  },

  // =======================================================================
  // KOŞULA BAĞLI (Conditional)
  // =======================================================================

  {
    id: "atr-dolasim-belgesi",
    name: "A.TR Dolaşım Belgesi",
    nameEn: "A.TR Movement Certificate",
    category: "kosula_bagli",
    description:
      "Türkiye ile Avrupa Birliği arasındaki Gümrük Birliği kapsamında sanayi ürünleri ve işlenmiş tarım ürünlerinin gümrük vergisiz (veya indirimli) dolaşımını sağlayan belgedir. Yalnızca serbest dolaşımda bulunan eşya için düzenlenir (menşe şartı aranmaz, serbest dolaşım yeterlidir). AB üyesi 27 ülke ile EFTA ülkelerine yapılan ihracatta kullanılır. Tarım ürünleri (HS 01-24) Gümrük Birliği kapsamı dışındadır.",
    requiredFor: [
      "EU", "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
      "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL",
      "PT", "RO", "SK", "SI", "ES", "SE",
    ],
    tips: [
      "A.TR belgesi sadece sanayi ürünleri ve işlenmiş tarım ürünleri için geçerlidir; ham tarım ürünleri (HS 01-24) için EUR.1 veya Form A kullanılır.",
      "Belge, gümrük çıkış işlemi sırasında gümrük müdürlüğünce vize edilmelidir; gümrükten sonra düzenlenmesi mümkün değildir.",
      "Elektronik A.TR sistemi (e-ATR) ile süreç hızlanmıştır; gümrük müşavirinizin sisteme erişimini doğrulayın.",
    ],
    fields: [
      "İhracatçı firma bilgileri",
      "Alıcı firma bilgileri",
      "Eşyanın tanımı",
      "Koli adedi, cinsi ve işaretleri",
      "Brüt ağırlık (kg)",
      "Fatura numarası ve tarihi",
      "Gümrük vizesi (çıkış gümrüğü)",
      "İhracatçı beyanı ve imzası",
    ],
    whereToGet:
      "Bağlı olunan Ticaret ve Sanayi Odası'ndan temin edilir, ardından çıkış gümrük müdürlüğünce vize (onay) edilir.",
    estimatedTime: "1-2 iş günü (oda başvurusu + gümrük vizesi)",
    cost: "300-800 TL (oda ücreti + gümrük harcı)",
    hsChapters: ["25-97"],
  },

  {
    id: "eur1-dolasim-belgesi",
    name: "EUR.1 Dolaşım Belgesi",
    nameEn: "EUR.1 Movement Certificate",
    category: "kosula_bagli",
    description:
      "Türkiye'nin Serbest Ticaret Anlaşması (STA) imzaladığı ülkelere yapılan ihracatta, tercihli gümrük vergisi indirimi sağlamak için düzenlenen menşe ispat belgesidir. A.TR'den farklı olarak, eşyanın Türkiye menşeli olduğunu kanıtlaması gerekir (menşe kuralları uygulanır). EFTA, Güney Kore, Malezya, Singapur, Gürcistan, Arnavutluk, Fas, Tunus, Mısır, İsrail gibi STA ülkelerine yapılan sevkiyatlarda kullanılır.",
    requiredFor: [
      "STA", "CH", "NO", "IS", "LI", "KR", "MY", "SG", "GE", "AL",
      "BA", "ME", "MK", "XK", "RS", "MD", "MA", "TN", "EG", "IL",
      "PS", "JO", "LB", "CL", "MU", "FO", "KO",
    ],
    tips: [
      "EUR.1 belgesi için eşyanın Türkiye menşeli olması şarttır; üçüncü ülke menşeli girdi kullanıyorsanız menşe kümülasyonu kurallarını kontrol edin.",
      "6.000 Euro altı sevkiyatlar için 'Fatura Beyanı' ile EUR.1 yerine geçen menşe beyanı yapılabilir; onaylanmış ihracatcılar için limit yoktur.",
      "Her STA'nın menşe kuralları farklı olabilir; Pan-Avrupa-Akdeniz (PEM) Menşe Kümülasyonu sistemi kapsamında kuralları mutlaka inceleyin.",
    ],
    fields: [
      "İhracatçı firma bilgileri",
      "Alıcı firma bilgileri",
      "Eşyanın tanımı ve GTİP kodu",
      "Menşe kriteri (wholly obtained / sufficient processing)",
      "Koli adedi, cinsi ve işaretleri",
      "Brüt ağırlık",
      "Fatura numarası ve tarihi",
      "Gümrük vizesi",
      "İhracatçı beyanı ve imzası",
    ],
    whereToGet:
      "Bağlı olunan Ticaret ve Sanayi Odası'ndan temin edilir, çıkış gümrük müdürlüğünce vize edilir.",
    estimatedTime: "1-3 iş günü",
    cost: "300-800 TL (oda ücreti + gümrük harcı)",
  },

  {
    id: "saglik-sertifikasi",
    name: "Sağlık Sertifikası / Fitosaniter Sertifika",
    nameEn: "Health Certificate / Phytosanitary Certificate",
    category: "kosula_bagli",
    description:
      "Gıda, tarım ürünleri, canlı hayvan ve bitkisel ürünlerin ihracatında, ürünün insan, hayvan veya bitki sağlığı açısından güvenli olduğunu belgeleyen resmi sertifikadır. Hayvansal ürünler için Veteriner Sağlık Sertifikası, bitkisel ürünler için Bitki Sağlık (Fitosaniter) Sertifikası düzenlenir. IPPC (Uluslararası Bitki Koruma Sözleşmesi) ve OIE (Dünya Hayvan Sağlığı Örgütü) standartlarına uygun olmalıdır.",
    requiredFor: ["*"],
    tips: [
      "Her ülkenin farklı sağlık gereksinimleri olabilir; ihracattan önce alıcı ülkenin ithalat koşullarını (SPS gereklilikleri) mutlaka araştırın.",
      "Sertifika başvurusunu sevkiyattan en az 5 iş günü önce yapın; laboratuvar analiz süreleri gecikmeye neden olabilir.",
      "AB'ye hayvansal ürün ihracatı için Türkiye'nin onaylı tesis listesinde yer almanız gerekir (TRACES sistemi).",
    ],
    fields: [
      "İhracatçı bilgileri",
      "Alıcı bilgileri ve varış ülkesi",
      "Ürünün tanımı, miktarı ve ambalaj bilgisi",
      "Menşe bilgisi",
      "Taşıma şekli ve araç bilgileri",
      "Muayene ve analiz sonuçları",
      "Sertifika numarası ve tarihi",
      "Veteriner/Bitki koruma müdürlüğü onayı",
    ],
    whereToGet:
      "Tarım ve Orman Bakanlığı İl/İlçe Müdürlükleri. Hayvansal ürünler: Veteriner Hizmetleri Genel Müdürlüğü. Bitkisel ürünler: Gıda ve Kontrol Genel Müdürlüğü.",
    estimatedTime: "3-7 iş günü (laboratuvar analizi dahil)",
    cost: "500-3.000 TL (ürün türü ve analiz kapsamına göre değişir)",
    hsChapters: [
      "01", "02", "03", "04", "05", "06", "07", "08", "09", "10",
      "11", "12", "13", "14", "15", "16", "17", "18", "19", "20",
      "21", "22", "23", "24",
    ],
  },

  {
    id: "gida-analiz-raporu",
    name: "Gıda Analiz Raporu",
    nameEn: "Food Analysis Report",
    category: "kosula_bagli",
    description:
      "Gıda ürünlerinin kimyasal, mikrobiyolojik ve fiziksel özelliklerinin laboratuvar ortamında test edilmesiyle elde edilen analiz raporudur. Alıcı ülkenin gıda güvenliği standartlarına (AB: EC 178/2002, ABD: FDA, Körfez: GSO) uygunluğun kanıtlanmasında kullanılır. Özellikle AB, ABD, Japonya ve Körfez ülkelerine gıda ihracatında büyük önem taşır.",
    requiredFor: ["EU", "US", "JP", "SA", "AE", "KW", "QA", "BH", "OM"],
    tips: [
      "Akredite laboratuvardan (TÜRKAK veya ilgili ülke akreditasyon kuruluşu onaylı) alınan raporlar kabul görür; akredite olmayan lab raporları reddedilebilir.",
      "AB'ye ihracatta pestisit kalıntı limitleri (MRL) çok sıkı denetlenir; ihracattan önce güncel MRL listesini kontrol edin.",
      "Raf ömrü analizi de yapılmasını tavsiye ederiz; özellikle uzun mesafeli sevkiyatlarda alıcı güvencesi sağlar.",
    ],
    fields: [
      "Numune bilgileri (ürün adı, parti numarası, üretim tarihi)",
      "Analiz parametreleri (mikrobiyolojik, kimyasal, fiziksel)",
      "Analiz yöntemi ve referans standart",
      "Sonuçlar ve limit değerler karşılaştırması",
      "Laboratuvar adı ve akreditasyon numarası",
      "Rapor numarası ve tarihi",
      "Yetkili imza ve mühür",
    ],
    whereToGet:
      "TÜRKAK akrediteli gıda analiz laboratuvarları, TÜBİTAK MAM, üniversite laboratuvarları veya özel akredite laboratuvarlar (SGS, Bureau Veritas, Intertek vb.).",
    estimatedTime: "5-15 iş günü (analiz türüne göre değişir)",
    cost: "1.000-10.000 TL (parametre sayısı ve analiz türüne göre değişir)",
    hsChapters: [
      "02", "03", "04", "07", "08", "09", "10", "11", "15", "16",
      "17", "18", "19", "20", "21", "22",
    ],
  },

  {
    id: "gmp-sertifikasi",
    name: "GMP Sertifikası (İyi Üretim Uygulamaları)",
    nameEn: "GMP Certificate (Good Manufacturing Practice)",
    category: "kosula_bagli",
    description:
      "İlaç, kozmetik, medikal cihaz ve bazı gıda takviyesi ürünlerinin üretiminde, uluslararası standartlara uygun üretim koşullarının sağlandığını belgeleyen sertifikadır. AB ülkeleri, ABD (FDA) ve birçok gelişmiş ülke, bu ürünlerin ithalatında GMP sertifikası şartı koşmaktadır. Türkiye'de Türkiye İlaç ve Tıbbi Cihaz Kurumu (TİTCK) tarafından denetleme yapılarak verilir.",
    requiredFor: ["EU", "US", "GB", "JP", "AU", "CA", "CH"],
    tips: [
      "GMP denetimi uzun sürebilir; sertifika yenileme sürecinizi ihracat planınızdan en az 6 ay önce başlatın.",
      "AB'ye ilaç ihracatı için 'EU GMP' uyumluluğu gerekir; TİTCK sertifikası tek başına yeterli olmayabilir, karşılıklı tanınma anlaşmalarını kontrol edin.",
      "Kozmetik ürünlerde AB Kozmetik Tüzüğü (EC 1223/2009) kapsamında Kozmetik Ürün Güvenlilik Raporu (CPSR) de ek olarak istenebilir.",
    ],
    fields: [
      "Üretici firma bilgileri ve tesis adresi",
      "Üretim yapılan ürün grupları",
      "Denetim tarihi ve kapsamı",
      "Uygunluk beyanı",
      "Sertifika numarası ve geçerlilik süresi",
      "Denetim kuruluşu yetkili imzası",
    ],
    whereToGet:
      "Türkiye İlaç ve Tıbbi Cihaz Kurumu (TİTCK). Kozmetik için: Sağlık Bakanlığı Türkiye İlaç ve Tıbbi Cihaz Kurumu.",
    estimatedTime: "1-6 ay (denetim süreci dahil)",
    cost: "10.000-50.000 TL (denetim kapsamı ve tesis büyüklüğüne göre)",
    hsChapters: ["30", "33", "34"],
  },

  {
    id: "serbest-satis-sertifikasi",
    name: "Serbest Satış Sertifikası (Free Sale Certificate)",
    nameEn: "Free Sale Certificate",
    category: "kosula_bagli",
    description:
      "Ürünün Türkiye'de serbest olarak üretilip satıldığını ve herhangi bir yasal kısıtlamaya tabi olmadığını belgeleyen resmi dokümandır. Özellikle kozmetik, gıda takviyesi, medikal cihaz ve ilaç ürünlerinin ihracatında alıcı ülke tarafından talep edilir. Ürünün menşe ülkede güvenli kabul edildiğinin bir göstergesi olarak değerlendirilir.",
    requiredFor: [
      "SA", "AE", "KW", "QA", "BH", "OM", "IQ", "EG", "DZ",
      "NG", "GH", "KE", "BR", "AR", "CO", "VN", "TH", "PH",
    ],
    tips: [
      "Serbest Satış Sertifikası genellikle alıcı ülke dilinde veya İngilizce tercümesiyle birlikte istenir; noter tasdikli tercüme hazırlayın.",
      "Bazı ülkeler bu belgenin konsolosluk tasdikli veya apostil şerhli olmasını ister; hedef ülkenin tasdik gereksinimlerini araştırın.",
      "Belgenin geçerlilik süresi genellikle 1-2 yıldır; ihracattan önce süresinin dolmadığından emin olun.",
    ],
    fields: [
      "Üretici/ihracatçı firma bilgileri",
      "Ürün adı ve tanımı",
      "Ürünün Türkiye'de serbest satışta olduğu beyanı",
      "İlgili kurum onayı",
      "Sertifika numarası ve tarihi",
      "Geçerlilik süresi",
    ],
    whereToGet:
      "Ürün türüne göre: Ticaret ve Sanayi Odası, Tarım ve Orman Bakanlığı, Sağlık Bakanlığı (TİTCK) veya ilgili meslek kuruluşları.",
    estimatedTime: "3-10 iş günü",
    cost: "500-2.000 TL",
    hsChapters: ["30", "33", "34", "21", "29"],
  },

  {
    id: "tip-onay-belgesi",
    name: "Tip Onay Belgesi (Type Approval Certificate)",
    nameEn: "Type Approval Certificate",
    category: "kosula_bagli",
    description:
      "Motorlu taşıtlar, tarım makineleri, elektrikli ekipmanlar ve bazı sanayi ürünlerinin, alıcı ülkenin teknik düzenlemelerine ve güvenlik standartlarına uygun olduğunu kanıtlayan belgedir. AB'ye araç veya aksam ihracatında UNECE (Birleşmiş Milletler Avrupa Ekonomik Komisyonu) tip onayı zorunludur. Türkiye'de Sanayi ve Teknoloji Bakanlığı veya TSE tarafından düzenlenir.",
    requiredFor: ["EU", "GB", "RU", "KZ", "BY", "EG", "SA", "AE"],
    tips: [
      "AB tip onayı (WVTA) almak uzun ve maliyetli bir süreçtir; yeni model veya varyant için en az 6-12 ay önceden başvurun.",
      "Aksam ve parça ihracatında 'e-mark' veya 'E-mark' işareti yeterli olabilir; araç bütün tip onayından ayrı değerlendirilir.",
      "Rusya ve Gümrük Birliği ülkeleri (EAEU) için ayrı bir 'TR CU' tip onayı gerekir; AB tip onayı kabul edilmez.",
    ],
    fields: [
      "Üretici firma bilgileri",
      "Ürün/araç tanımı ve teknik özellikleri",
      "Test ve muayene sonuçları",
      "Uygunluk beyanı referans standartları",
      "Tip onay numarası",
      "Geçerlilik süresi",
      "Onay kuruluşu bilgileri",
    ],
    whereToGet:
      "Sanayi ve Teknoloji Bakanlığı, Türk Standartları Enstitüsü (TSE) veya yetkilendirilmiş teknik servisler.",
    estimatedTime: "1-6 ay (test süreçleri dahil)",
    cost: "5.000-100.000 TL (ürün türü ve test kapsamına göre büyük değişiklik gösterir)",
    hsChapters: ["84", "85", "87"],
  },

  {
    id: "ce-belgesi",
    name: "CE Uygunluk İşareti / Belgesi",
    nameEn: "CE Marking / Certificate",
    category: "kosula_bagli",
    description:
      "Avrupa Birliği'ne ihraç edilen sanayi ürünlerinin, AB teknik mevzuatına (direktifler/tüzükler) uygun olduğunu gösteren zorunlu uygunluk işaretidir. Makine, elektrikli ekipman, oyuncak, kişisel koruyucu donanım, tıbbi cihaz, basınçlı ekipman gibi geniş bir ürün yelpazesini kapsar. CE işareti olmadan bu ürünlerin AB pazarına girişi mümkün değildir.",
    requiredFor: [
      "EU", "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
      "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL",
      "PT", "RO", "SK", "SI", "ES", "SE", "NO", "IS", "LI", "CH", "TR",
    ],
    tips: [
      "CE işareti 'belge' değil, 'uygunluk beyanı' sürecidir; üretici kendi uygunluk beyanını (DoC) düzenler ve sorumluluğu üstlenir.",
      "Yüksek riskli ürünlerde (tıbbi cihaz, asansör, basınçlı ekipman vb.) 'Onaylanmış Kuruluş' (Notified Body) denetimi zorunludur.",
      "AB uygunluk beyanı (EU Declaration of Conformity) ile teknik dosyayı (Technical File) en az 10 yıl saklayın; piyasa denetimi sırasında ibraz etmeniz gerekebilir.",
    ],
    fields: [
      "Üretici firma bilgileri",
      "Ürün tanımı ve model/tip numarası",
      "Uygulanan AB direktifleri/tüzükleri",
      "Uyumlaştırılmış standartlar referansları",
      "Onaylanmış kuruluş numarası (gerekiyorsa)",
      "AB Uygunluk Beyanı (DoC)",
      "Teknik dosya özeti",
      "CE işareti uygulama tarihi",
    ],
    whereToGet:
      "Üretici tarafından kendi bünyesinde hazırlanır. Yüksek riskli ürünler için TSE, TÜRKAK akrediteli test kuruluşları veya AB onaylanmış kuruluşları (Notified Bodies) devreye girer.",
    estimatedTime: "2-12 hafta (ürün riskine ve test gereksinimlerine göre)",
    cost: "3.000-50.000 TL (basit ürünlerde düşük; tıbbi cihaz ve makine gibi karmaşık ürünlerde yüksek)",
    hsChapters: [
      "84", "85", "87", "90", "94", "95", "73", "76",
    ],
  },

  {
    id: "gozetim-belgesi",
    name: "Gözetim Belgesi (İthalat Gözetimi)",
    nameEn: "Surveillance Certificate",
    category: "kosula_bagli",
    description:
      "Bazı ürünlerin ithalatında alıcı ülke tarafından uygulanan gözetim önlemi kapsamında talep edilen belgedir. Özellikle çelik, tekstil, seramik ve bazı tarım ürünlerinin AB, ABD veya diğer ülkelere ihracatında karşılaşılır. Gözetim belgesi, ithalatçı tarafından alınır ancak ihracatçının da bu gerekliliği bilmesi ve evrak uyumunu sağlaması önemlidir.",
    requiredFor: ["EU", "US"],
    tips: [
      "Gözetim belgesi ihracatçıdan değil, ithalatçıdan talep edilir; ancak fatura ve menşe bilgilerinizin gözetim başvurusuyla uyumlu olması şarttır.",
      "AB'nin çelik ürünleri için uyguladığı 'Safeguard' kotaları kapsamında, gözetim belgesi olmadan ithalat yapılamaz; alıcınızı önceden bilgilendirin.",
      "Gözetim belgesi geçerlilik süresi sınırlıdır (genellikle 2-4 ay); sevkiyat planlamanızı buna göre yapın.",
    ],
    fields: [
      "İthalatçı firma bilgileri (alıcı ülke)",
      "İhracatçı firma bilgileri",
      "Eşya tanımı ve GTİP kodu",
      "Miktar ve değer",
      "Menşe ülke",
      "Gözetim belgesi numarası ve geçerlilik tarihi",
    ],
    whereToGet:
      "İthalatçı tarafından alıcı ülke ticaret bakanlığından alınır. İhracatçı olarak destekleyici belgeleri (fatura, menşe şahadetnamesi) sağlamanız gerekir.",
    estimatedTime: "İthalatçı başvurusuna bağlı (genellikle 5-15 iş günü)",
    cost: "İhracatçı için doğrudan maliyeti yoktur; ithalatçı masrafıdır.",
    hsChapters: ["72", "73", "61", "62", "63", "69"],
  },

  {
    id: "cites-belgesi",
    name: "CITES Belgesi",
    nameEn: "CITES Permit",
    category: "kosula_bagli",
    description:
      "Nesli tehlike altındaki yabani hayvan ve bitki türlerinin uluslararası ticaretini düzenleyen CITES Sözleşmesi (Washington Sözleşmesi) kapsamında, bu türlerden elde edilen ürünlerin ihracatı için alınması zorunlu olan izin belgesidir. Deri, kürk, egzotik ahşap, canlı hayvan/bitki, geleneksel tıp ürünleri gibi kalemler bu kapsama girebilir.",
    requiredFor: ["*"],
    tips: [
      "CITES kapsamındaki türleri www.cites.org üzerinden kontrol edin; bilmeden yapılan ihracat ciddi cezai yaptırımlara yol açabilir.",
      "CITES belgesi hem ihracatçı hem ithalatçı ülkeden alınmalıdır; tek taraflı belge yeterli değildir.",
      "Bazı ürünler tamamen yasaktır (Ek-I türleri); ticari amaçlı ihracata izin verilmez. İhracat izni yalnızca Ek-II ve Ek-III türleri için mümkündür.",
    ],
    fields: [
      "Başvuru sahibi bilgileri",
      "Tür adı (Latince ve Türkçe)",
      "CITES ek numarası (Ek-I, II veya III)",
      "Ürün tanımı ve miktarı",
      "Menşe ülke ve kaynak (çiftlik, doğa, vb.)",
      "Varış ülkesi",
      "Taşıma yöntemi",
      "İzin numarası ve geçerlilik süresi",
    ],
    whereToGet:
      "Tarım ve Orman Bakanlığı, Doğa Koruma ve Milli Parklar Genel Müdürlüğü.",
    estimatedTime: "15-30 iş günü",
    cost: "1.000-5.000 TL (tür ve işlem kapsamına göre değişir)",
    hsChapters: ["01", "05", "06", "41", "42", "43", "44", "97"],
  },

  // =======================================================================
  // TAVSİYE (Recommended)
  // =======================================================================

  {
    id: "sigorta-policesi",
    name: "Sigorta Poliçesi / Sertifikası",
    nameEn: "Insurance Certificate / Policy",
    category: "tavsiye",
    description:
      "Taşıma sırasında malın hasar görmesi, kaybolması veya çalınması risklerine karşı teminat sağlayan belgedir. CIF ve CIP teslim şekillerinde satıcının sigorta yaptırması zorunludur. FOB ve EXW teslim şekillerinde zorunlu olmamakla birlikte, ticari güvenlik açısından şiddetle tavsiye edilir. Akreditifli işlemlerde banka sigorta poliçesinin ibrazını isteyebilir.",
    requiredFor: ["*"],
    tips: [
      "CIF satışlarda sigorta tutarı, fatura bedelinin en az %110'u olmalıdır (UCP 600 kuralı); akreditifte farklı oran belirtilmişse ona uyun.",
      "ICC (Institute Cargo Clauses) sigorta tipleri: A (tam kapsamlı), B (kısmi), C (temel); alıcıyla hangi kapsam üzerinde anlaştığınızı netleştirin.",
      "Sigorta poliçesi tarihinin, yükleme tarihinden önce olması gerekir; sonradan düzenlenen poliçeler geçersiz sayılabilir.",
    ],
    fields: [
      "Sigorta ettiren (satıcı) bilgileri",
      "Lehdar (alıcı) bilgileri",
      "Sigortalı malın tanımı ve değeri",
      "Sigorta bedeli ve döviz cinsi",
      "Taşıma güzergahı (çıkış-varış)",
      "Taşıma aracı bilgileri",
      "Teminat kapsamı (ICC A/B/C)",
      "Poliçe numarası ve tarihi",
      "Hasar ihbar prosedürü",
    ],
    whereToGet:
      "Sigorta şirketleri, acenteleri veya broker'lar. Türk Eximbank nakliyat sigortası da sunar.",
    estimatedTime: "Aynı gün (poliçe düzenlenmesi genellikle hızlıdır)",
    cost: "Mal bedelinin %0.3-%1.5 arası (güzergah, mal cinsi ve kapsama göre değişir)",
  },

  {
    id: "banka-referans-mektubu",
    name: "Banka Referans Mektubu",
    nameEn: "Bank Reference Letter",
    category: "tavsiye",
    description:
      "İhracatçı firmanın mali güvenilirliğini ve banka ile olan ilişkisini gösteren resmi yazıdır. Alıcının veya alıcı bankasının, ihracatçının ticari güvenilirliğini teyit etmek istemesi halinde talep edilir. Özellikle ilk kez çalışılan alıcılarda, büyük tutarlı siparişlerde ve akreditif müzakerelerinde güven artırıcı bir belge olarak kullanılır.",
    requiredFor: ["*"],
    tips: [
      "Referans mektubunun İngilizce düzenlenmesini isteyin; uluslararası ticarette standart dil İngilizcedir.",
      "Mektupta hesap bakiyesi bilgisi verilmez, yalnızca 'müşterimizdir ve ilişkimiz tatminkardır' gibi genel ifadeler yer alır.",
      "Birden fazla bankadan referans mektubu almak, alıcı nezdinde güvenilirliğinizi artırır.",
    ],
    fields: [
      "Banka adı ve şube bilgileri",
      "Firma unvanı ve hesap bilgileri (genel)",
      "Müşteri ilişkisinin süresi",
      "Genel değerlendirme ifadesi",
      "Banka yetkilisi imza ve kaşesi",
      "Mektup tarihi ve referans numarası",
    ],
    whereToGet: "Çalışılan ticari banka şubesi.",
    estimatedTime: "1-3 iş günü",
    cost: "200-1.000 TL (banka komisyon tarifesine göre)",
  },

  {
    id: "kalite-kontrol-raporu",
    name: "Kalite Kontrol / Muayene Raporu",
    nameEn: "Quality Inspection Report / Certificate",
    category: "tavsiye",
    description:
      "Sevkiyat öncesi malın kalite, miktar ve ambalaj uygunluğunun bağımsız bir gözetim firması veya akredite laboratuvar tarafından denetlendiğini belgeleyen rapordur. Alıcının güvenini sağlamak, anlaşmazlıkları önlemek ve ticari ilişkiyi güçlendirmek için kullanılır. Bazı ülkeler (Cezayir, Suudi Arabistan, Nijerya vb.) belirli ürün gruplarında zorunlu sevk öncesi inspeksiyon (PSI) talep eder.",
    requiredFor: [
      "DZ", "SA", "NG", "CI", "CM", "ET", "KE", "TZ", "BD",
      "IR", "IQ", "UZ",
    ],
    tips: [
      "SGS, Bureau Veritas, Intertek veya Cotecna gibi uluslararası gözetim firmalarıyla çalışmak, alıcı nezdinde kabul görme oranını artırır.",
      "Sevk öncesi inspeksiyon (PSI) zorunlu olan ülkelere ihracatta, onaylı gözetim şirketi raporu olmadan gümrük çıkışı yapılamaz.",
      "Kalite kontrol raporunu sevkiyattan en az 1 hafta önce planlamaya dahil edin; gözetim firmasının programa alması zaman gerektirir.",
    ],
    fields: [
      "Gözetim firması ve denetçi bilgileri",
      "İhracatçı ve alıcı bilgileri",
      "Ürün tanımı ve sipariş referansı",
      "Denetim tarihi ve yeri",
      "Denetim kapsamı (kalite, miktar, ambalaj)",
      "Numune alma yöntemi ve sonuçlar",
      "Uygunluk kararı (Pass/Fail)",
      "Rapor numarası ve tarihi",
      "Fotoğraflar ve kanıt dökümanları",
    ],
    whereToGet:
      "Uluslararası gözetim firmaları (SGS, Bureau Veritas, Intertek, Cotecna, TÜV) veya TÜRKAK akrediteli yerli muayene kuruluşları.",
    estimatedTime: "3-7 iş günü (denetim planlaması ve rapor hazırlığı dahil)",
    cost: "2.000-15.000 TL (denetim kapsamı, ürün miktarı ve gözetim firmasına göre değişir)",
  },
];

// ---------------------------------------------------------------------------
// Region/country groupings for document filtering
// ---------------------------------------------------------------------------

const EU_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
  "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
  "PL", "PT", "RO", "SK", "SI", "ES", "SE",
]);

const STA_COUNTRIES = new Set([
  "CH", "NO", "IS", "LI", "KR", "MY", "SG", "GE", "AL", "BA",
  "ME", "MK", "XK", "RS", "MD", "MA", "TN", "EG", "IL", "PS",
  "JO", "LB", "CL", "MU", "FO",
]);

// ---------------------------------------------------------------------------
// Helper: Get documents required for a specific country and HS code
// ---------------------------------------------------------------------------

/**
 * Verilen bölge, HS kodu ve ticaret anlaşması durumuna göre
 * gerekli ihracat belgelerini filtreler ve döndürür.
 *
 * @param region - ISO 3166-1 alpha-2 ülke kodu (örn: "DE", "US", "SA")
 * @param hsCode - HS kodu (örn: "0802" veya "8703"). İlk 2 hane (fasıl) kullanılır.
 * @param isEU - Hedef ülkenin AB üyesi olup olmadığı (otomatik algılanır)
 * @param hasSTA - Hedef ülkeyle Serbest Ticaret Anlaşması olup olmadığı (otomatik algılanır)
 * @returns Filtrelenmiş ExportDocument dizisi (zorunlu → koşula bağlı → tavsiye sıralamasıyla)
 */
export function getRequiredDocuments(
  region: string,
  hsCode?: string,
  isEU?: boolean,
  hasSTA?: boolean,
): ExportDocument[] {
  const countryCode = region.toUpperCase();

  // Auto-detect EU and STA status if not explicitly provided
  const effectiveIsEU = isEU ?? EU_COUNTRIES.has(countryCode);
  const effectiveHasSTA = hasSTA ?? STA_COUNTRIES.has(countryCode);

  // Extract HS chapter (first 2 digits)
  const hsChapter = hsCode ? hsCode.slice(0, 2).padStart(2, "0") : undefined;

  const results: ExportDocument[] = [];

  for (const doc of EXPORT_DOCUMENTS) {
    let include = false;

    // 1. Zorunlu documents are always included
    if (doc.category === "zorunlu") {
      include = true;
    }

    // 2. Koşula bağlı documents: check region and HS chapter match
    if (doc.category === "kosula_bagli") {
      // Check region match
      const regionMatch =
        doc.requiredFor.includes("*") ||
        doc.requiredFor.includes(countryCode) ||
        (doc.requiredFor.includes("EU") && effectiveIsEU) ||
        (doc.requiredFor.includes("STA") && effectiveHasSTA);

      // Check HS chapter match (if document has hsChapters restriction)
      const hsMatch =
        !doc.hsChapters ||
        !hsChapter ||
        doc.hsChapters.includes(hsChapter);

      // Special logic for A.TR: only for EU + industrial products (HS 25-97)
      if (doc.id === "atr-dolasim-belgesi") {
        const hsNum = hsChapter ? parseInt(hsChapter, 10) : 25;
        include = effectiveIsEU && hsNum >= 25;
      }
      // Special logic for EUR.1: only for STA countries
      else if (doc.id === "eur1-dolasim-belgesi") {
        include = effectiveHasSTA;
      }
      // CITES: always include if HS chapter matches (regardless of region)
      else if (doc.id === "cites-belgesi") {
        include = hsMatch && doc.requiredFor.includes("*");
        // Only include if HS chapter is explicitly in the list
        if (hsChapter && doc.hsChapters) {
          include = doc.hsChapters.includes(hsChapter);
        }
      }
      // For other conditional documents
      else {
        include = regionMatch && hsMatch;
      }
    }

    // 3. Tavsiye documents: always include but lower priority
    if (doc.category === "tavsiye") {
      // Check if specifically recommended for this region
      const regionMatch =
        doc.requiredFor.includes("*") ||
        doc.requiredFor.includes(countryCode);

      include = regionMatch;
    }

    if (include) {
      results.push(doc);
    }
  }

  // Sort by category priority: zorunlu → kosula_bagli → tavsiye
  const categoryOrder: Record<string, number> = {
    zorunlu: 0,
    kosula_bagli: 1,
    tavsiye: 2,
  };

  results.sort(
    (a, b) => categoryOrder[a.category] - categoryOrder[b.category],
  );

  return results;
}

// ---------------------------------------------------------------------------
// Helper: Get category label in Turkish
// ---------------------------------------------------------------------------

export function getCategoryLabel(
  category: ExportDocument["category"],
): string {
  switch (category) {
    case "zorunlu":
      return "Zorunlu";
    case "kosula_bagli":
      return "Koşula Bağlı";
    case "tavsiye":
      return "Tavsiye Edilen";
  }
}

// ---------------------------------------------------------------------------
// Helper: Get category description
// ---------------------------------------------------------------------------

export function getCategoryDescription(
  category: ExportDocument["category"],
): string {
  switch (category) {
    case "zorunlu":
      return "Her ihracat işleminde mutlaka hazırlanması gereken temel belgeler.";
    case "kosula_bagli":
      return "Hedef ülke, ürün grubu veya ticaret anlaşmasına bağlı olarak gerekli olan belgeler.";
    case "tavsiye":
      return "Yasal olarak zorunlu olmamakla birlikte, ticari güvenlik ve profesyonellik açısından hazırlanması önerilen belgeler.";
  }
}

/**
 * HS Kodu Hiyerarşisi — Alt kategori analizi için
 *
 * HS 2-hane (Chapter) → HS 4-hane (Heading) kırılımı
 * UN Comtrade'den HS4/6 seviyesinde veri çekmek için kullanılır.
 *
 * Kaynak: WCO Harmonized System, Türk GTİP sınıflandırması
 */

// ─── HS4 Alt Kategorileri (En çok ihracat yapılan sektörler) ───

// HS 62: Örülmemiş Giyim Eşyası (Tekstil sektörünün ana kodu)
const HS62_HEADINGS: Record<string, string> = {
  "6201": "Erkek palto, kaban, pelerin",
  "6202": "Kadın palto, kaban, pelerin",
  "6203": "Erkek takım elbise, ceket, pantolon",
  "6204": "Kadın takım elbise, ceket, etek, pantolon",
  "6205": "Erkek gömlek",
  "6206": "Kadın bluz, gömlek",
  "6207": "Erkek atlet, boxer, pijama",
  "6208": "Kadın kombinezon, gecelik",
  "6209": "Bebek giyim eşyası",
  "6210": "Keçe/dokunmamış giyim",
  "6211": "Eşofman, kayak giyim, mayo",
  "6212": "Sütyen, korse, jartiyer",
  "6213": "Mendil",
  "6214": "Şal, eşarp, fular",
  "6215": "Kravat, papyon",
  "6216": "Eldiven",
  "6217": "Diğer giyim aksesuarları",
};

// HS 61: Örme Giyim Eşyası
const HS61_HEADINGS: Record<string, string> = {
  "6101": "Erkek örme palto, ceket",
  "6102": "Kadın örme palto, ceket",
  "6103": "Erkek örme takım, pantolon",
  "6104": "Kadın örme takım, etek, pantolon",
  "6105": "Erkek örme gömlek, tişört",
  "6106": "Kadın örme bluz, gömlek",
  "6107": "Erkek örme iç çamaşırı, pijama",
  "6108": "Kadın örme iç çamaşırı, gecelik",
  "6109": "Tişört, atlet, fanila",
  "6110": "Kazak, süveter, hırka",
  "6111": "Bebek örme giyim",
  "6112": "Eşofman, kayak, mayo (örme)",
  "6113": "Kaplanmış örme giyim",
  "6114": "Diğer örme giyim",
  "6115": "Çorap, külotlu çorap",
  "6116": "Örme eldiven",
  "6117": "Diğer örme aksesuarlar",
};

// HS 87: Motorlu Taşıtlar
const HS87_HEADINGS: Record<string, string> = {
  "8701": "Traktörler",
  "8702": "Otobüsler (10+ kişilik)",
  "8703": "Binek otomobiller",
  "8704": "Yük taşıma araçları",
  "8705": "Özel amaçlı araçlar (itfaiye, vinç)",
  "8706": "Şasi (motorlu)",
  "8707": "Karoseri",
  "8708": "Aksam ve parçalar",
  "8709": "Fabrika içi taşıma araçları",
  "8711": "Motosikletler",
  "8712": "Bisikletler",
  "8713": "Tekerlekli sandalyeler",
  "8714": "Aksam ve parça (motosiklet/bisiklet)",
  "8716": "Römork ve yarı römork",
};

// HS 84: Makineler
const HS84_HEADINGS: Record<string, string> = {
  "8401": "Nükleer reaktörler",
  "8402": "Buhar kazanları",
  "8403": "Merkezi ısıtma kazanları",
  "8408": "Dizel motorlar",
  "8409": "Motor aksam ve parçaları",
  "8413": "Pompalar",
  "8414": "Hava/vakum pompaları, kompresörler",
  "8415": "Klima cihazları",
  "8418": "Buzdolabı, dondurucu",
  "8419": "Isıtma/soğutma makineleri",
  "8421": "Santrifüjler, filtre cihazları",
  "8422": "Bulaşık makinesi, ambalajlama",
  "8424": "Püskürtme cihazları",
  "8428": "Kaldırma/taşıma makineleri",
  "8429": "Buldozer, ekskavatör",
  "8431": "İş makinesi aksam parça",
  "8432": "Tarım makineleri (toprak)",
  "8433": "Biçerdöver, çim biçme",
  "8438": "Gıda makineleri",
  "8443": "Baskı/yazıcı makineleri",
  "8450": "Çamaşır makineleri",
  "8452": "Dikiş makineleri",
  "8455": "Metal hadde makineleri",
  "8462": "Metal işleme presleri",
  "8471": "Bilgi işlem makineleri (bilgisayar)",
  "8474": "Kırma/öğütme makineleri",
  "8479": "Diğer makineler",
  "8481": "Vanalar, musluklar",
  "8482": "Rulmanlar",
  "8483": "Transmisyon milleri, dişliler",
};

// HS 72: Demir ve Çelik
const HS72_HEADINGS: Record<string, string> = {
  "7201": "Pik demir",
  "7202": "Ferro alaşımlar",
  "7204": "Hurda demir/çelik",
  "7206": "Demir (ingot)",
  "7207": "Yarı mamul demir/çelik",
  "7208": "Sıcak hadde yassı çelik (≥600mm)",
  "7209": "Soğuk hadde yassı çelik (≥600mm)",
  "7210": "Kaplanmış yassı çelik (≥600mm)",
  "7213": "Sıcak hadde çubuk",
  "7214": "Çelik çubuk (dövme/işlenmiş)",
  "7216": "Profiller (L, T, U, H)",
  "7219": "Paslanmaz yassı çelik (≥600mm)",
  "7222": "Paslanmaz çubuk",
  "7225": "Alaşımlı yassı çelik",
  "7227": "Alaşımlı sıcak hadde çubuk",
  "7228": "Diğer alaşımlı çubuk/profil",
};

// HS 39: Plastikler
const HS39_HEADINGS: Record<string, string> = {
  "3901": "Polietilen (PE)",
  "3902": "Polipropilen (PP)",
  "3903": "Polistiren (PS)",
  "3904": "PVC",
  "3906": "Akrilik polimer",
  "3907": "Poliester, polikarbonat, epoksi",
  "3908": "Poliamid (naylon)",
  "3909": "Amino reçineler",
  "3910": "Silikon",
  "3917": "Plastik borular",
  "3919": "Yapışkan plastik levha/şerit",
  "3920": "Plastik levha/film (diğer)",
  "3921": "Plastik levha (gözenekli/takviyeli)",
  "3923": "Plastik ambalaj (kutu, şişe, çanta)",
  "3924": "Plastik sofra/mutfak eşyası",
  "3926": "Diğer plastik eşya",
};

// HS 20: Sebze/Meyve Konserveleri (Gıda)
const HS20_HEADINGS: Record<string, string> = {
  "2001": "Sirke/asetik asitle hazırlanan sebze/meyve",
  "2002": "Domates konserve (bütün/parça)",
  "2003": "Mantar konserve",
  "2004": "Dondurulmamış sebze konserve",
  "2005": "Diğer sebze konserve",
  "2006": "Şekerle korunan meyve",
  "2007": "Reçel, marmelat, jöle",
  "2008": "Meyve konserve, fıstık ezmesi",
  "2009": "Meyve suları",
};

// HS 94: Mobilya
const HS94_HEADINGS: Record<string, string> = {
  "9401": "Oturma mobilyası (koltuk, sandalye)",
  "9402": "Tıbbi mobilya (ameliyat masası)",
  "9403": "Diğer mobilya (masa, dolap, yatak)",
  "9404": "Yatak, yorgan, yastık",
  "9405": "Aydınlatma cihazları, avizeler",
  "9406": "Prefabrik yapılar",
};

// HS 69: Seramik
const HS69_HEADINGS: Record<string, string> = {
  "6901": "Refrakter tuğla",
  "6902": "Refrakter ürünler",
  "6904": "Tuğla, blok",
  "6905": "Kiremit",
  "6906": "Seramik boru",
  "6907": "Seramik karo (duvar/yer)",
  "6909": "Kimya sanayi seramik",
  "6910": "Seramik lavabo, klozet, küvet",
  "6911": "Sofra/mutfak seramik (porselen)",
  "6912": "Sofra/mutfak seramik (diğer)",
  "6913": "Heykelcik, süs eşyası",
  "6914": "Diğer seramik eşya",
};

// HS 85: Elektrikli Makineler
const HS85_HEADINGS: Record<string, string> = {
  "8501": "Elektrik motorları, jeneratörler",
  "8502": "Elektrik üretim grupları",
  "8504": "Transformatörler",
  "8506": "Piller (birincil)",
  "8507": "Akümülatörler",
  "8509": "Ev aletleri (elektrikli)",
  "8511": "Ateşleme/marş cihazları",
  "8516": "Elektrikli ısıtıcılar, fırın",
  "8517": "Telefon, iletişim cihazları",
  "8518": "Mikrofon, hoparlör, kulaklık",
  "8521": "Video kayıt cihazları",
  "8523": "Veri kayıt ortamları (disk, USB)",
  "8525": "Verici cihazlar, kameralar",
  "8527": "Radyo alıcıları",
  "8528": "Monitör, TV, projektör",
  "8529": "TV/radyo aksam parça",
  "8531": "Ses/görüntü sinyal cihazları",
  "8532": "Kondansatörler",
  "8533": "Dirençler",
  "8534": "Baskılı devreler",
  "8536": "Şalter, fiş, priz",
  "8537": "Elektrik kumanda tabloları",
  "8538": "Aksam parça (şalter vb.)",
  "8539": "Lambalar, aydınlatma",
  "8541": "Diyotlar, transistörler",
  "8542": "Entegre devreler (IC)",
  "8544": "Kablolar, iletkenler",
};

// ─── Ana Mapping: HS2 → Alt başlıklar ───

const HS4_HIERARCHY: Record<string, Record<string, string>> = {
  "61": HS61_HEADINGS,
  "62": HS62_HEADINGS,
  "72": HS72_HEADINGS,
  "84": HS84_HEADINGS,
  "85": HS85_HEADINGS,
  "87": HS87_HEADINGS,
  "39": HS39_HEADINGS,
  "20": HS20_HEADINGS,
  "69": HS69_HEADINGS,
  "94": HS94_HEADINGS,
};

/**
 * Bir HS2 kodunun HS4 alt başlıklarını döndür
 */
export function getHS4Children(hs2: string): { code: string; label: string }[] {
  const headings = HS4_HIERARCHY[hs2];
  if (!headings) return [];
  return Object.entries(headings).map(([code, label]) => ({ code, label }));
}

/**
 * HS4 kodunun Türkçe açıklamasını döndür
 */
export function getHS4Label(hs4: string): string | null {
  const hs2 = hs4.substring(0, 2);
  return HS4_HIERARCHY[hs2]?.[hs4] ?? null;
}

/**
 * Desteklenen HS2 kodlarını döndür (alt kategori analizi yapılabilen)
 */
export function getSupportedHS2Codes(): string[] {
  return Object.keys(HS4_HIERARCHY);
}

/**
 * HS kodu hiyerarşisinde kaç alt başlık olduğunu döndür
 */
export function getHS4Count(hs2: string): number {
  return Object.keys(HS4_HIERARCHY[hs2] || {}).length;
}

// ─── Sektör Sabitleri ───

export const SECTOR_LABELS: Record<string, string> = {
  tekstil: "Tekstil & Hazır Giyim",
  gida: "Gıda & İçecek",
  otomotiv: "Otomotiv & Yan Sanayi",
  makine: "Makine & Ekipman",
  kimya: "Kimya & Plastik",
  demir_celik: "Demir & Çelik",
  insaat: "İnşaat Malzemeleri",
  mobilya: "Mobilya & Orman Ürünleri",
  tarim: "Tarım & Hayvancılık",
  elektronik: "Elektronik & Elektrik",
  seramik: "Seramik & Cam",
  madencilik: "Madencilik & Mineraller",
  saglik: "Sağlık & İlaç",
  kozmetik: "Kozmetik & Kişisel Bakım",
  diger: "Diğer",
};

export type SectorKey = keyof typeof SECTOR_LABELS;

// Sektör → ilgili HS2 kodları (Harmonized System 2-digit)
export const SECTOR_HS_MAPPING: Record<string, string[]> = {
  tekstil: [
    "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "60", "61",
    "62", "63",
  ],
  gida: [
    "02", "03", "04", "07", "08", "09", "10", "11", "12", "15", "16", "17",
    "18", "19", "20", "21", "22", "23", "24",
  ],
  otomotiv: ["87"],
  makine: ["84", "85"],
  kimya: [
    "28", "29", "31", "32", "34", "35", "36", "37", "38", "39", "40",
  ],
  demir_celik: ["72", "73"],
  insaat: ["25", "68", "69", "70"],
  mobilya: ["44", "94"],
  tarim: [
    "01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12",
    "13", "14",
  ],
  elektronik: ["85", "90"],
  seramik: ["69"],
  madencilik: ["25", "26", "27", "71"],
  saglik: ["30", "90"],
  kozmetik: ["33", "34"],
  diger: [],
};

// HS2 kodu → Türkçe açıklama (sektör alt kırılımları)
export const HS_CODE_LABELS: Record<string, string> = {
  "01": "Canlı hayvanlar",
  "02": "Et ve yenilen sakatat",
  "03": "Balıklar ve su ürünleri",
  "04": "Süt ürünleri, yumurta, bal",
  "05": "Diğer hayvansal ürünler",
  "06": "Canlı ağaçlar ve çiçekler",
  "07": "Sebzeler",
  "08": "Meyveler",
  "09": "Kahve, çay, baharat",
  "10": "Hububat (tahıllar)",
  "11": "Değirmencilik ürünleri",
  "12": "Yağlı tohum ve meyveler",
  "13": "Lak, zamk, reçine",
  "14": "Örme bitkisel maddeler",
  "15": "Hayvansal/bitkisel yağlar",
  "16": "Et ve balık konserveleri",
  "17": "Şeker ve şeker mamulleri",
  "18": "Kakao ve kakao müstahzarları",
  "19": "Hububat ve un müstahzarları",
  "20": "Sebze/meyve konserveleri",
  "21": "Çeşitli gıda müstahzarları",
  "22": "İçecekler",
  "23": "Gıda sanayii artıkları",
  "24": "Tütün",
  "25": "Tuz, kükürt, taş, alçı",
  "26": "Metal cevherleri",
  "27": "Mineral yakıtlar",
  "28": "Anorganik kimyasallar",
  "29": "Organik kimyasallar",
  "30": "Eczacılık ürünleri",
  "31": "Gübreler",
  "32": "Debagat/boyacılık ürünleri",
  "33": "Uçucu yağlar, kozmetikler",
  "34": "Sabun, yüzey aktif maddeler",
  "35": "Albüminler, tutkallar",
  "36": "Barut ve patlayıcılar",
  "37": "Fotoğrafçılık ürünleri",
  "38": "Çeşitli kimyasal ürünler",
  "39": "Plastikler",
  "40": "Kauçuk",
  "44": "Ağaç ve ahşap eşya",
  "50": "İpek",
  "51": "Yün",
  "52": "Pamuk",
  "53": "Bitkisel tekstil elyafları",
  "54": "Sentetik filamentler",
  "55": "Sentetik devamsız lifler",
  "56": "Vatka, keçe, dokunmamış",
  "57": "Halılar",
  "58": "Özel dokunmuş mensucat",
  "59": "Emdirilmiş/sıvanmış mensucat",
  "60": "Örme eşya (metraj)",
  "61": "Örme giyim eşyası",
  "62": "Örülmemiş giyim eşyası",
  "63": "Tekstil eşya, eski giyim",
  "68": "Taş, alçı, çimento eşya",
  "69": "Seramik ürünleri",
  "70": "Cam ve cam eşya",
  "71": "Değerli taşlar, metaller",
  "72": "Demir ve çelik",
  "73": "Demir/çelik eşya",
  "84": "Makineler, mekanik cihazlar",
  "85": "Elektrikli makine ve cihazlar",
  "87": "Motorlu taşıtlar",
  "90": "Optik, tıbbi cihazlar",
  "94": "Mobilya, aydınlatma",
};

// Sektöre göre önerilen başlangıç ülkeleri
export const SECTOR_RECOMMENDED_COUNTRIES: Record<string, string[]> = {
  tekstil: ["DE", "GB", "ES", "NL", "US", "IQ"],
  gida: ["IQ", "DE", "SA", "AE", "GB", "RU"],
  otomotiv: ["DE", "GB", "FR", "IT", "US"],
  makine: ["DE", "US", "GB", "RU", "IQ"],
  kimya: ["DE", "NL", "IT", "EG", "US"],
  demir_celik: ["IQ", "AE", "IL", "EG", "US"],
  insaat: ["IQ", "AZ", "GE", "TM", "LY"],
  mobilya: ["IQ", "DE", "GB", "SA", "AZ"],
  tarim: ["IQ", "RU", "DE", "SA", "AE"],
  elektronik: ["DE", "GB", "IQ", "AZ", "US"],
  seramik: ["DE", "GB", "IQ", "IL", "US"],
  madencilik: ["CN", "IN", "DE", "US", "IT"],
  saglik: ["DE", "IQ", "AZ", "GB", "US"],
  kozmetik: ["IQ", "AZ", "GE", "TM", "DE"],
  diger: ["DE", "GB", "US", "IQ", "AE"],
};

export const COMPANY_SIZE_LABELS: Record<string, string> = {
  micro: "Mikro (1-9 çalışan)",
  small: "Küçük (10-49 çalışan)",
  medium: "Orta (50-249 çalışan)",
  large: "Büyük (250+ çalışan)",
};

export const EXPORT_EXPERIENCE_LABELS: Record<string, string> = {
  none: "Henüz ihracat yapmıyorum",
  beginner: "Yeni başlıyorum (1-3 yıl)",
  intermediate: "Deneyimli (3-10 yıl)",
  experienced: "Uzman (10+ yıl)",
};

export const REVENUE_BRACKETS = [
  { value: "0-5M", label: "0 – 5 Milyon ₺" },
  { value: "5-25M", label: "5 – 25 Milyon ₺" },
  { value: "25-100M", label: "25 – 100 Milyon ₺" },
  { value: "100M+", label: "100 Milyon ₺ üzeri" },
] as const;

export const REGION_OPTIONS = [
  { value: "europe", label: "Avrupa" },
  { value: "middle_east", label: "Orta Doğu" },
  { value: "asia", label: "Asya" },
  { value: "africa", label: "Afrika" },
  { value: "americas", label: "Amerika" },
  { value: "cis", label: "BDT Ülkeleri" },
] as const;

/**
 * Sektör için ana HS2 kodunu döndürür (en temsili)
 */
export function getPrimaryHsCode(sector: string): string | null {
  const mapping: Record<string, string> = {
    tekstil: "62",
    gida: "20",
    otomotiv: "87",
    makine: "84",
    kimya: "39",
    demir_celik: "72",
    insaat: "69",
    mobilya: "94",
    tarim: "07",
    elektronik: "85",
    seramik: "69",
    madencilik: "25",
    saglik: "30",
    kozmetik: "33",
    diger: "",
  };
  return mapping[sector] || null;
}

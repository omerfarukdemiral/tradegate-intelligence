// ---------------------------------------------------------------------------
// Transit Routes — Turkey to 80+ Countries
// Realistic shipping/logistics data from major Turkish ports, borders, and
// railway terminals. All descriptions in Turkish.
// ---------------------------------------------------------------------------

export interface TransitRoute {
  mode: "Karayolu" | "Denizyolu" | "Havayolu" | "Demiryolu" | "Multimodal";
  days: number;
  reason: string;
  costLevel: "dusuk" | "orta" | "yuksek";
  recommended: boolean;
  portOrBorder?: string;
}

// ---------------------------------------------------------------------------
// Route Data
// ---------------------------------------------------------------------------

export const TRANSIT_ROUTES: Record<string, TransitRoute[]> = {
  // =======================================================================
  // EUROPE (34 countries)
  // =======================================================================

  // --- Germany (DE) ---
  DE: [
    {
      mode: "Karayolu",
      days: 5,
      reason: "Kapikule-Bulgaristan-Sırbistan-Macaristan-Avusturya uzerinden TIR tasiması",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Demiryolu",
      days: 8,
      reason: "Halkali-Sofya-Belgrad-Budapeşte-Viyana-Munih intermodal hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Frankfurt/Munih direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- United Kingdom (GB) ---
  GB: [
    {
      mode: "Denizyolu",
      days: 12,
      reason: "Ambarli-Felixstowe konteyner hattı, Manş gecişi dahil",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Karayolu",
      days: 7,
      reason: "Kapikule uzerinden Avrupa transit, Calais-Dover feribot gecişi",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Londra Heathrow kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Italy (IT) ---
  IT: [
    {
      mode: "Denizyolu",
      days: 5,
      reason: "Mersin/Ambarli-Trieste Ro-Ro feribot hattı",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Karayolu",
      days: 4,
      reason: "Kapikule-Bulgaristan-Sırbistan-Macaristan-Slovenya uzerinden TIR",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Milano/Roma direkt kargo",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- France (FR) ---
  FR: [
    {
      mode: "Karayolu",
      days: 6,
      reason: "Kapikule uzerinden Balkanlar-Avusturya-Almanya-Fransa TIR tasiması",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 10,
      reason: "Ambarli-Marsilya konteyner hattı, Akdeniz rotası",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Paris CDG direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Spain (ES) ---
  ES: [
    {
      mode: "Denizyolu",
      days: 10,
      reason: "Mersin-Barcelona/Valencia Akdeniz konteyner hattı",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Karayolu",
      days: 7,
      reason: "Kapikule-Avrupa transit, Fransa uzerinden İspanya'ya TIR",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Madrid/Barcelona kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Netherlands (NL) ---
  NL: [
    {
      mode: "Karayolu",
      days: 5,
      reason: "Kapikule-Balkanlar-Almanya uzerinden Rotterdam'a TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 11,
      reason: "Ambarli-Rotterdam konteyner hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Amsterdam Schiphol kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Belgium (BE) ---
  BE: [
    {
      mode: "Karayolu",
      days: 5,
      reason: "Kapikule-Almanya uzerinden Antwerp/Bruksel'e TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 11,
      reason: "Ambarli-Antwerp konteyner hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Bruksel kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Poland (PL) ---
  PL: [
    {
      mode: "Karayolu",
      days: 4,
      reason: "Kapikule-Bulgaristan-Romanya-Macaristan uzerinden Varşova'ya TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Demiryolu",
      days: 7,
      reason: "Halkali-Sofya-Budapeşte-Varşova intermodal tren",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Varşova direkt kargo",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Romania (RO) ---
  RO: [
    {
      mode: "Karayolu",
      days: 2,
      reason: "Kapikule-Bulgaristan uzerinden Romanya'ya TIR tasiması",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 3,
      reason: "Ambarli/Pendik-Köstence Ro-Ro feribot hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Bükreş kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Bulgaria (BG) ---
  BG: [
    {
      mode: "Karayolu",
      days: 1,
      reason: "Kapikule sınır kapısından direkt TIR gecişi, en yakın AB komşusu",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Demiryolu",
      days: 2,
      reason: "Halkali-Sofya demiryolu hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Sofya kısa mesafe kargo",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Greece (GR) ---
  GR: [
    {
      mode: "Karayolu",
      days: 1,
      reason: "İpsala/Pazarkule sınır kapısından direkt TIR gecişi",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "İpsala",
    },
    {
      mode: "Denizyolu",
      days: 3,
      reason: "İzmir-Pire konteyner feeder hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "İzmir",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Atina kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Czech Republic (CZ) ---
  CZ: [
    {
      mode: "Karayolu",
      days: 4,
      reason: "Kapikule-Bulgaristan-Macaristan-Slovakya uzerinden Prag'a TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Demiryolu",
      days: 7,
      reason: "Halkali-Sofya-Budapeşte-Prag intermodal hat",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Prag direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Austria (AT) ---
  AT: [
    {
      mode: "Karayolu",
      days: 4,
      reason: "Kapikule-Bulgaristan-Sırbistan-Macaristan uzerinden Viyana'ya TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Demiryolu",
      days: 6,
      reason: "Halkali-Sofya-Budapeşte-Viyana intermodal tren",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Viyana direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Hungary (HU) ---
  HU: [
    {
      mode: "Karayolu",
      days: 3,
      reason: "Kapikule-Bulgaristan-Sırbistan uzerinden Budapeşte'ye TIR",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Demiryolu",
      days: 5,
      reason: "Halkali-Sofya-Belgrad-Budapeşte intermodal hat",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Budapeşte kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Sweden (SE) ---
  SE: [
    {
      mode: "Karayolu",
      days: 6,
      reason: "Kapikule-Avrupa transit, Almanya-Danimarka uzerinden İsveç'e TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 14,
      reason: "Ambarli-Göteborg konteyner hattı, Kuzey Avrupa rotası",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Stockholm kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Denmark (DK) ---
  DK: [
    {
      mode: "Karayolu",
      days: 5,
      reason: "Kapikule-Avrupa transit, Almanya uzerinden Kopenhag'a TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 13,
      reason: "Ambarli-Kopenhag konteyner hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Kopenhag kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Finland (FI) ---
  FI: [
    {
      mode: "Denizyolu",
      days: 15,
      reason: "Ambarli-Helsinki konteyner hattı, Baltık rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Karayolu",
      days: 7,
      reason: "Kapikule-Avrupa transit, Polonya-Litvanya-Letonya-Estonya uzerinden feribot",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Helsinki direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Portugal (PT) ---
  PT: [
    {
      mode: "Denizyolu",
      days: 11,
      reason: "Mersin-Lizbon Akdeniz-Atlantik konteyner hattı",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Karayolu",
      days: 8,
      reason: "Kapikule-Avrupa transit, Fransa-İspanya uzerinden Portekiz'e TIR",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Lizbon kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Slovakia (SK) ---
  SK: [
    {
      mode: "Karayolu",
      days: 4,
      reason: "Kapikule-Bulgaristan-Macaristan uzerinden Bratislava'ya TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Demiryolu",
      days: 6,
      reason: "Halkali-Budapeşte-Bratislava intermodal hat",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Bratislava kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Ireland (IE) ---
  IE: [
    {
      mode: "Denizyolu",
      days: 14,
      reason: "Ambarli-Dublin konteyner hattı, Kuzey Avrupa rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Multimodal",
      days: 8,
      reason: "Kapikule TIR ile İngiltere'ye, ardından feribot ile İrlanda'ya",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Dublin kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Norway (NO) ---
  NO: [
    {
      mode: "Karayolu",
      days: 7,
      reason: "Kapikule-Avrupa transit, Almanya-Danimarka uzerinden Norveç'e TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 14,
      reason: "Ambarli-Oslo konteyner hattı, Kuzey Denizi rotası",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Oslo kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Switzerland (CH) ---
  CH: [
    {
      mode: "Karayolu",
      days: 5,
      reason: "Kapikule-Bulgaristan-Sırbistan-Avusturya uzerinden İsviçre'ye TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Demiryolu",
      days: 7,
      reason: "Halkali-Viyana-Zurih intermodal tren",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Zurih/Cenevre direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Ukraine (UA) ---
  UA: [
    {
      mode: "Denizyolu",
      days: 3,
      reason: "Ambarli-Odessa Karadeniz konteyner hattı",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Karayolu",
      days: 3,
      reason: "Kapikule-Bulgaristan-Romanya uzerinden Ukrayna'ya TIR",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Kiev kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Croatia (HR) ---
  HR: [
    {
      mode: "Karayolu",
      days: 3,
      reason: "Kapikule-Bulgaristan-Sırbistan uzerinden Hırvatistan'a TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 6,
      reason: "Ambarli-Rijeka Adriyatik feeder hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Zagreb kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Slovenia (SI) ---
  SI: [
    {
      mode: "Karayolu",
      days: 4,
      reason: "Kapikule-Bulgaristan-Sırbistan-Macaristan uzerinden Ljubljana'ya TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 6,
      reason: "Ambarli-Koper Adriyatik konteyner hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Ljubljana kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Serbia (RS) ---
  RS: [
    {
      mode: "Karayolu",
      days: 2,
      reason: "Kapikule-Bulgaristan uzerinden Belgrad'a TIR, kısa transit",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Demiryolu",
      days: 4,
      reason: "Halkali-Sofya-Belgrad demiryolu hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Belgrad kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Bosnia and Herzegovina (BA) ---
  BA: [
    {
      mode: "Karayolu",
      days: 3,
      reason: "Kapikule-Bulgaristan-Sırbistan uzerinden Saraybosna'ya TIR",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Multimodal",
      days: 5,
      reason: "Ambarli'dan Adriyatik limanına deniz, ardından karayolu ile Bosna'ya",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Saraybosna kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Montenegro (ME) ---
  ME: [
    {
      mode: "Karayolu",
      days: 3,
      reason: "Kapikule-Bulgaristan-Sırbistan uzerinden Karadağ'a TIR",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 5,
      reason: "Ambarli-Bar limanı Adriyatik feeder hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Podgorica kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Albania (AL) ---
  AL: [
    {
      mode: "Karayolu",
      days: 2,
      reason: "Kapikule-Yunanistan uzerinden veya Makedonya transit Arnavutluk'a TIR",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 4,
      reason: "İzmir-Durres Adriyatik feeder hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "İzmir",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Tiran kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Kosovo (XK) ---
  XK: [
    {
      mode: "Karayolu",
      days: 2,
      reason: "Kapikule-Bulgaristan-Sırbistan uzerinden veya Makedonya transit Kosova'ya TIR",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Multimodal",
      days: 4,
      reason: "Selanik limanına deniz, ardından karayolu ile Priştina'ya",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Priştina kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Moldova (MD) ---
  MD: [
    {
      mode: "Karayolu",
      days: 3,
      reason: "Kapikule-Bulgaristan-Romanya uzerinden Moldova'ya TIR",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 5,
      reason: "Ambarli-Köstence Ro-Ro, ardından karayolu ile Kişinev'e",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Kişinev kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Lithuania (LT) ---
  LT: [
    {
      mode: "Karayolu",
      days: 5,
      reason: "Kapikule-Romanya-Polonya uzerinden Vilnius'a TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 14,
      reason: "Ambarli-Klaipeda Baltık konteyner hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Vilnius kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Latvia (LV) ---
  LV: [
    {
      mode: "Karayolu",
      days: 5,
      reason: "Kapikule-Romanya-Polonya-Litvanya uzerinden Riga'ya TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 15,
      reason: "Ambarli-Riga Baltık konteyner hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Riga kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Estonia (EE) ---
  EE: [
    {
      mode: "Karayolu",
      days: 6,
      reason: "Kapikule-Romanya-Polonya-Litvanya-Letonya uzerinden Tallinn'e TIR",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kapikule",
    },
    {
      mode: "Denizyolu",
      days: 16,
      reason: "Ambarli-Tallinn Baltık konteyner hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Tallinn kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // =======================================================================
  // MIDDLE EAST & NORTH AFRICA (17 countries)
  // =======================================================================

  // --- Iraq (IQ) ---
  IQ: [
    {
      mode: "Karayolu",
      days: 2,
      reason: "Habur sınır kapısından direkt TIR gecişi, en yoğun ticaret güzergahı",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Habur",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Bağdat/Erbil direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Denizyolu",
      days: 10,
      reason: "Mersin-Umm Qasr konteyner hattı, Basra Körfezi rotası",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Mersin",
    },
  ],

  // --- United Arab Emirates (AE) ---
  AE: [
    {
      mode: "Denizyolu",
      days: 10,
      reason: "Mersin-Jebel Ali (Dubai) konteyner hattı, Suveyş Kanalı rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Dubai direkt kargo ucuşu, yuksek frekanslı hat",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Multimodal",
      days: 6,
      reason: "Habur uzerinden Irak transit, ardından Körfez'e karayolu",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Habur",
    },
  ],

  // --- Saudi Arabia (SA) ---
  SA: [
    {
      mode: "Denizyolu",
      days: 8,
      reason: "Mersin-Cidde konteyner hattı, Kızıldeniz rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Riyad/Cidde direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Multimodal",
      days: 7,
      reason: "Habur-Irak transit, ardından Suudi Arabistan'a karayolu",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Habur",
    },
  ],

  // --- Egypt (EG) ---
  EG: [
    {
      mode: "Denizyolu",
      days: 5,
      reason: "Mersin-İskenderiye Akdeniz konteyner hattı, kısa mesafe",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Kahire direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Denizyolu",
      days: 4,
      reason: "İzmir-Port Said konteyner feeder hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "İzmir",
    },
  ],

  // --- Israel (IL) ---
  IL: [
    {
      mode: "Denizyolu",
      days: 4,
      reason: "Mersin-Hayfa Doğu Akdeniz konteyner hattı",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Tel Aviv kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Denizyolu",
      days: 5,
      reason: "Ambarli-Ashdod konteyner feeder hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
  ],

  // --- Jordan (JO) ---
  JO: [
    {
      mode: "Karayolu",
      days: 3,
      reason: "Habur-Irak-Ürdün transit veya Cilvegözü-Suriye transit TIR",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Habur",
    },
    {
      mode: "Denizyolu",
      days: 6,
      reason: "Mersin-Akabe konteyner hattı, Kızıldeniz rotası",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Amman direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Lebanon (LB) ---
  LB: [
    {
      mode: "Denizyolu",
      days: 3,
      reason: "Mersin-Beyrut Doğu Akdeniz feeder hattı, çok kısa mesafe",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Beyrut direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Karayolu",
      days: 3,
      reason: "Cilvegözü-Suriye transit ile Lubnan'a TIR (güzergaha bağlı)",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Cilvegözü",
    },
  ],

  // --- Kuwait (KW) ---
  KW: [
    {
      mode: "Denizyolu",
      days: 10,
      reason: "Mersin-Kuveyt Shuwaikh konteyner hattı, Körfez rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Kuveyt direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Multimodal",
      days: 5,
      reason: "Habur-Irak transit, ardından Kuveyt'e karayolu",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Habur",
    },
  ],

  // --- Qatar (QA) ---
  QA: [
    {
      mode: "Denizyolu",
      days: 12,
      reason: "Mersin-Hamad Port konteyner hattı, Körfez rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Doha direkt kargo ucuşu, Qatar Cargo hub",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Bahrain (BH) ---
  BH: [
    {
      mode: "Denizyolu",
      days: 12,
      reason: "Mersin-Khalifa Bin Salman konteyner hattı, Körfez rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Bahreyn kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Oman (OM) ---
  OM: [
    {
      mode: "Denizyolu",
      days: 11,
      reason: "Mersin-Sohar/Muskat konteyner hattı, Hint Okyanusu rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Muskat kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Iran (IR) ---
  IR: [
    {
      mode: "Karayolu",
      days: 3,
      reason: "Gürbulak sınır kapısından direkt TIR gecişi",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Gürbulak",
    },
    {
      mode: "Demiryolu",
      days: 5,
      reason: "Van-Tebriz demiryolu hattı (sınırlı kapasite)",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Van",
    },
    {
      mode: "Denizyolu",
      days: 12,
      reason: "Mersin-Bandar Abbas konteyner hattı",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Mersin",
    },
  ],

  // --- Morocco (MA) ---
  MA: [
    {
      mode: "Denizyolu",
      days: 8,
      reason: "Ambarli-Tanca Med Akdeniz-Atlantik konteyner hattı",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Kazablanka kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Tunisia (TN) ---
  TN: [
    {
      mode: "Denizyolu",
      days: 6,
      reason: "Mersin-Tunus Rades Akdeniz konteyner hattı",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Tunus kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Libya (LY) ---
  LY: [
    {
      mode: "Denizyolu",
      days: 5,
      reason: "Mersin-Misrata/Trablus Akdeniz konteyner hattı",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Trablus kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Algeria (DZ) ---
  DZ: [
    {
      mode: "Denizyolu",
      days: 7,
      reason: "Ambarli-Cezayir Akdeniz konteyner hattı",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Cezayir kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Syria (SY) ---
  SY: [
    {
      mode: "Karayolu",
      days: 2,
      reason: "Cilvegözü/Öncüpınar sınır kapısından Suriye'ye TIR (duruma bağlı)",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Cilvegözü",
    },
    {
      mode: "Denizyolu",
      days: 3,
      reason: "Mersin-Lazkiye konteyner feeder hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Mersin",
    },
  ],

  // =======================================================================
  // CENTRAL ASIA & CIS (7 countries)
  // =======================================================================

  // --- Azerbaijan (AZ) ---
  AZ: [
    {
      mode: "Karayolu",
      days: 3,
      reason: "Türkgözü/Sarp sınır kapısından Gürcistan transit ile Azerbaycan'a TIR",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Türkgözü",
    },
    {
      mode: "Havayolu",
      days: 1,
      reason: "İstanbul-Bakü direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Demiryolu",
      days: 5,
      reason: "Kars-Tiflis-Bakü (BTK) demiryolu hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Kars",
    },
  ],

  // --- Georgia (GE) ---
  GE: [
    {
      mode: "Karayolu",
      days: 1,
      reason: "Sarp sınır kapısından direkt TIR gecişi, Artvin-Batum güzergahı",
      costLevel: "dusuk",
      recommended: true,
      portOrBorder: "Sarp",
    },
    {
      mode: "Denizyolu",
      days: 2,
      reason: "Trabzon-Batum Karadeniz feeder hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Trabzon",
    },
    {
      mode: "Demiryolu",
      days: 3,
      reason: "Kars-Tiflis demiryolu hattı (BTK)",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Kars",
    },
  ],

  // --- Turkmenistan (TM) ---
  TM: [
    {
      mode: "Denizyolu",
      days: 5,
      reason: "Trabzon-Turkmenbashi Hazar Denizi Ro-Ro hattı",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Trabzon",
    },
    {
      mode: "Multimodal",
      days: 7,
      reason: "Sarp-Gürcistan-Azerbaycan transit, ardından Hazar Denizi feribot",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Sarp",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Aşkabat kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Uzbekistan (UZ) ---
  UZ: [
    {
      mode: "Multimodal",
      days: 10,
      reason: "Trabzon-Turkmenbashi deniz, ardından demiryolu ile Taşkent'e",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Trabzon",
    },
    {
      mode: "Demiryolu",
      days: 12,
      reason: "Kars-Bakü-Turkmenbashi-Taşkent Orta Koridor demiryolu",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Kars",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Taşkent direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Kazakhstan (KZ) ---
  KZ: [
    {
      mode: "Multimodal",
      days: 12,
      reason: "Kars-Bakü-Aktau Orta Koridor, deniz+demiryolu kombinasyonu",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kars",
    },
    {
      mode: "Demiryolu",
      days: 14,
      reason: "Halkali-Bakü-Aktau-Almatı trans-Hazar demiryolu hattı",
      costLevel: "dusuk",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Almatı/Astana direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Kyrgyzstan (KG) ---
  KG: [
    {
      mode: "Multimodal",
      days: 14,
      reason: "Orta Koridor: deniz+demiryolu ile Kazakistan transit, ardından Bişkek'e",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Kars",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Bişkek kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Karayolu",
      days: 15,
      reason: "İran-Turkmenistan-Ozbekistan transit ile Kırgızistan'a TIR",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Gürbulak",
    },
  ],

  // --- Russia (RU) ---
  RU: [
    {
      mode: "Denizyolu",
      days: 5,
      reason: "Ambarli-Novorossiysk Karadeniz konteyner hattı",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Karayolu",
      days: 4,
      reason: "Sarp-Gürcistan transit ile Rusya sınırına TIR",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Sarp",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Moskova kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // =======================================================================
  // ASIA-PACIFIC (12 countries)
  // =======================================================================

  // --- China (CN) ---
  CN: [
    {
      mode: "Denizyolu",
      days: 25,
      reason: "Ambarli-Şanghay/Ningbo ana konteyner hattı, Suveyş-Hint Okyanusu rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Demiryolu",
      days: 15,
      reason: "Halkali-Xi'an Çin Ekspresi, Orta Koridor/Kuzey Koridor demiryolu",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Halkali",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-Pekin/Şanghay kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Japan (JP) ---
  JP: [
    {
      mode: "Denizyolu",
      days: 30,
      reason: "Ambarli-Yokohama/Kobe ana konteyner hattı, Suveyş-Singapur rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-Tokyo Narita direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Multimodal",
      days: 22,
      reason: "Demiryolu ile Çin'e, ardından deniz ile Japonya'ya aktarma",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Halkali",
    },
  ],

  // --- South Korea (KR) ---
  KR: [
    {
      mode: "Denizyolu",
      days: 28,
      reason: "Ambarli-Busan ana konteyner hattı, Suveyş-Singapur rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-Seul Incheon kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Multimodal",
      days: 20,
      reason: "Demiryolu ile Çin'e, ardından deniz feeder ile Busan'a",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Halkali",
    },
  ],

  // --- India (IN) ---
  IN: [
    {
      mode: "Denizyolu",
      days: 14,
      reason: "Mersin-Nhava Sheva (Mumbai) konteyner hattı, Suveyş-Arap Denizi rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Mumbai/Delhi direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Denizyolu",
      days: 16,
      reason: "Ambarli-Chennai konteyner hattı, Guney Hindistan rotası",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Ambarli",
    },
  ],

  // --- Pakistan (PK) ---
  PK: [
    {
      mode: "Denizyolu",
      days: 12,
      reason: "Mersin-Karachi konteyner hattı, Suveyş-Arap Denizi rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Karaçi/Lahor kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Multimodal",
      days: 10,
      reason: "İran transit karayolu ile Belucistan uzerinden Pakistan'a",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Gürbulak",
    },
  ],

  // --- Bangladesh (BD) ---
  BD: [
    {
      mode: "Denizyolu",
      days: 18,
      reason: "Mersin-Chittagong konteyner hattı, Suveyş-Bengal Körfezi rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Dakka kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Thailand (TH) ---
  TH: [
    {
      mode: "Denizyolu",
      days: 20,
      reason: "Ambarli-Laem Chabang (Bangkok) konteyner hattı, Suveyş-Hint Okyanusu rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Bangkok kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Vietnam (VN) ---
  VN: [
    {
      mode: "Denizyolu",
      days: 22,
      reason: "Ambarli-Ho Chi Minh City konteyner hattı, Suveyş-Singapur rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-Hanoi/Ho Chi Minh kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Malaysia (MY) ---
  MY: [
    {
      mode: "Denizyolu",
      days: 20,
      reason: "Mersin-Port Klang konteyner hattı, Suveyş-Malakka Boğazı rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Kuala Lumpur kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Indonesia (ID) ---
  ID: [
    {
      mode: "Denizyolu",
      days: 22,
      reason: "Ambarli-Tanjung Priok (Jakarta) konteyner hattı, Hint Okyanusu rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-Jakarta kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Singapore (SG) ---
  SG: [
    {
      mode: "Denizyolu",
      days: 18,
      reason: "Mersin-Singapur ana konteyner hattı, global hub limanı",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Singapur kargo ucuşu, Changi hub",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Australia (AU) ---
  AU: [
    {
      mode: "Denizyolu",
      days: 30,
      reason: "Ambarli-Melbourne/Sidney konteyner hattı, Suveyş-Hint Okyanusu rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-Sidney kargo ucuşu (aktarmalı, Dubai/Singapur hub)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // =======================================================================
  // AMERICAS (5 countries)
  // =======================================================================

  // --- United States (US) ---
  US: [
    {
      mode: "Denizyolu",
      days: 22,
      reason: "Ambarli-New York/Newark konteyner hattı, Atlantik rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-New York/Chicago direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Denizyolu",
      days: 28,
      reason: "Mersin-Los Angeles konteyner hattı, Suveyş-Pasifik rotası",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Mersin",
    },
  ],

  // --- Canada (CA) ---
  CA: [
    {
      mode: "Denizyolu",
      days: 22,
      reason: "Ambarli-Montreal konteyner hattı, Kuzey Atlantik rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Toronto kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
    {
      mode: "Denizyolu",
      days: 30,
      reason: "Mersin-Vancouver konteyner hattı, Suveyş-Pasifik rotası",
      costLevel: "orta",
      recommended: false,
      portOrBorder: "Mersin",
    },
  ],

  // --- Mexico (MX) ---
  MX: [
    {
      mode: "Denizyolu",
      days: 24,
      reason: "Ambarli-Veracruz konteyner hattı, Atlantik-Karayip rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-Meksika City kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Brazil (BR) ---
  BR: [
    {
      mode: "Denizyolu",
      days: 22,
      reason: "Ambarli-Santos konteyner hattı, Guney Atlantik rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-São Paulo kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Argentina (AR) ---
  AR: [
    {
      mode: "Denizyolu",
      days: 26,
      reason: "Ambarli-Buenos Aires konteyner hattı, Guney Atlantik rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-Buenos Aires kargo ucuşu (aktarmalı)",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // =======================================================================
  // SUB-SAHARAN AFRICA (5 countries)
  // =======================================================================

  // --- Nigeria (NG) ---
  NG: [
    {
      mode: "Denizyolu",
      days: 16,
      reason: "Ambarli-Lagos (Apapa/Tin Can) konteyner hattı, Bati Afrika rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Lagos direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Kenya (KE) ---
  KE: [
    {
      mode: "Denizyolu",
      days: 14,
      reason: "Mersin-Mombasa konteyner hattı, Kızıldeniz-Doğu Afrika rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Nairobi direkt kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- South Africa (ZA) ---
  ZA: [
    {
      mode: "Denizyolu",
      days: 20,
      reason: "Ambarli-Durban/Cape Town konteyner hattı, Guney Afrika rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 3,
      reason: "İstanbul-Johannesburg kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Ghana (GH) ---
  GH: [
    {
      mode: "Denizyolu",
      days: 15,
      reason: "Ambarli-Tema konteyner hattı, Bati Afrika rotası",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Ambarli",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Akra kargo ucuşu",
      costLevel: "yuksek",
      recommended: false,
    },
  ],

  // --- Ethiopia (ET) ---
  ET: [
    {
      mode: "Denizyolu",
      days: 14,
      reason: "Mersin-Cibuti konteyner hattı, ardından karayolu ile Addis Ababa'ya",
      costLevel: "orta",
      recommended: true,
      portOrBorder: "Mersin",
    },
    {
      mode: "Havayolu",
      days: 2,
      reason: "İstanbul-Addis Ababa direkt kargo ucuşu, Ethiopian Cargo hub",
      costLevel: "yuksek",
      recommended: false,
    },
  ],
};

// ---------------------------------------------------------------------------
// Defaults & Helpers
// ---------------------------------------------------------------------------

export const DEFAULT_TRANSIT: TransitRoute = {
  mode: "Denizyolu",
  days: 14,
  reason: "Standart konteyner hattı",
  costLevel: "orta",
  recommended: true,
};

/**
 * Returns all transit routes for a given ISO-3166-1 alpha-2 country code.
 * Falls back to a generic sea freight route if the country is not in the data.
 */
export function getTransitRoutes(countryCode: string): TransitRoute[] {
  return TRANSIT_ROUTES[countryCode] ?? [DEFAULT_TRANSIT];
}

/**
 * Returns the single recommended route for a country.
 * If none is explicitly marked, returns the first available route.
 */
export function getRecommendedRoute(countryCode: string): TransitRoute {
  const routes = getTransitRoutes(countryCode);
  return routes.find((r) => r.recommended) ?? routes[0];
}

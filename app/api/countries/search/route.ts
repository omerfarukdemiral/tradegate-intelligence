import { NextResponse } from "next/server";
import { getAllCountries } from "@/lib/api/rest-countries";
import { cached, TTL } from "@/lib/cache";

// Frankfurter (ECB) destekli para birimleri
const SUPPORTED_CURRENCIES: Record<string, string> = {
  AUD: "AUD", BGN: "BGN", BRL: "BRL", CAD: "CAD", CHF: "CHF",
  CNY: "CNY", CZK: "CZK", DKK: "DKK", EUR: "EUR", GBP: "GBP",
  HKD: "HKD", HUF: "HUF", IDR: "IDR", ILS: "ILS", INR: "INR",
  ISK: "ISK", JPY: "JPY", KRW: "KRW", MXN: "MXN", MYR: "MYR",
  NOK: "NOK", NZD: "NZD", PHP: "PHP", PLN: "PLN", RON: "RON",
  SEK: "SEK", SGD: "SGD", THB: "THB", TRY: "TRY", USD: "USD",
  ZAR: "ZAR",
};

// Türkçe ülke isimleri eşleştirmesi (top 30 ihracat destinasyonu)
const TR_NAMES: Record<string, string> = {
  DE: "almanya", US: "amerika abd", GB: "ingiltere birlesik krallik",
  IQ: "irak", IT: "italya", FR: "fransa", ES: "ispanya",
  NL: "hollanda", AE: "birlesik arap emirlikleri bae", SA: "suudi arabistan",
  EG: "misir", BG: "bulgaristan", RO: "romanya", GR: "yunanistan",
  PL: "polonya", RU: "rusya", CN: "cin", JP: "japonya",
  KR: "guney kore", BR: "brezilya", IN: "hindistan", TR: "turkiye",
  IL: "israil", SE: "isvec", NO: "norvec", DK: "danimarka",
  CH: "isvicre", AT: "avusturya", BE: "belcika", CZ: "cekya cek cumhuriyeti",
  HU: "macaristan", PT: "portekiz", IE: "irlanda", FI: "finlandiya",
  AU: "avustralya", CA: "kanada", MX: "meksika", ZA: "guney afrika",
  UA: "ukrayna", GE: "gurcistan", AZ: "azerbaycan", KZ: "kazakistan",
  UZ: "ozbekistan", TN: "tunus", MA: "fas", LY: "libya",
  SY: "suriye", JO: "urdun", LB: "lubnan", KW: "kuveyt",
};

function getCurrencyForCountry(
  currencies: Record<string, { name: string; symbol: string }>
): string {
  const codes = Object.keys(currencies);
  // Frankfurter'da desteklenen bir para birimi bul
  for (const code of codes) {
    if (SUPPORTED_CURRENCIES[code]) return code;
  }
  // Yoksa USD proxy kullan
  return "USD";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.toLowerCase().trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const allCountries = await cached("countries:all", TTL.LONG, () =>
    getAllCountries()
  );

  const results = allCountries
    .filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        (TR_NAMES[c.code]?.includes(q) ?? false)
    )
    .slice(0, 10)
    .map((c) => ({
      code: c.code,
      name: c.name,
      flag: c.flag,
      capital: c.capital,
      region: c.region,
      currencyCode: getCurrencyForCountry(c.currencies),
    }));

  return NextResponse.json({ results });
}

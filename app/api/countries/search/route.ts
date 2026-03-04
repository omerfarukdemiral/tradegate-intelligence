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
        c.capital.toLowerCase().includes(q)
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

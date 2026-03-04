const BASE_URL = "https://restcountries.com/v3.1";

export interface CountryInfo {
  code: string;
  name: string;
  officialName: string;
  capital: string;
  region: string;
  subregion: string;
  population: number;
  area: number;
  currencies: Record<string, { name: string; symbol: string }>;
  languages: Record<string, string>;
  timezones: string[];
  flag: string;
  flagSvg: string;
  borders: string[];
}

export async function getCountryByCode(code: string): Promise<CountryInfo | null> {
  try {
    const res = await fetch(`${BASE_URL}/alpha/${code}`, {
      next: { revalidate: 86400 }, // 24h cache
    });

    if (!res.ok) return null;

    const [data] = await res.json();

    return {
      code: data.cca2,
      name: data.name.common,
      officialName: data.name.official,
      capital: data.capital?.[0] ?? "N/A",
      region: data.region,
      subregion: data.subregion ?? "",
      population: data.population,
      area: data.area,
      currencies: data.currencies ?? {},
      languages: data.languages ?? {},
      timezones: data.timezones ?? [],
      flag: data.flag,
      flagSvg: data.flags?.svg ?? "",
      borders: data.borders ?? [],
    };
  } catch {
    return null;
  }
}

export async function getAllCountries(): Promise<CountryInfo[]> {
  try {
    const res = await fetch(
      `${BASE_URL}/all?fields=cca2,name,capital,region,subregion,population,currencies,languages,flag,flags`,
      { next: { revalidate: 86400 } }
    );

    if (!res.ok) return [];

    const data = await res.json();

    return data.map(
      (d: Record<string, unknown>): CountryInfo => ({
        code: d.cca2 as string,
        name: (d.name as { common: string }).common,
        officialName: (d.name as { official: string }).official,
        capital: (d.capital as string[])?.[0] ?? "N/A",
        region: d.region as string,
        subregion: (d.subregion as string) ?? "",
        population: d.population as number,
        area: 0,
        currencies: (d.currencies as CountryInfo["currencies"]) ?? {},
        languages: (d.languages as Record<string, string>) ?? {},
        timezones: [],
        flag: d.flag as string,
        flagSvg: (d.flags as { svg: string })?.svg ?? "",
        borders: [],
      })
    );
  } catch {
    return [];
  }
}

const BASE_URL = "https://api.frankfurter.dev/v1";

export interface CurrencyRates {
  base: string;
  date: string;
  rates: Record<string, number>;
}

export interface CurrencyTimeSeries {
  base: string;
  startDate: string;
  endDate: string;
  rates: Record<string, Record<string, number>>;
}

export interface CurrencyTimePoint {
  date: string;
  rate: number;
}

/**
 * Güncel döviz kurlarını al
 */
export async function getLatestRates(
  base = "EUR",
  symbols?: string[]
): Promise<CurrencyRates | null> {
  try {
    let url = `${BASE_URL}/latest?base=${base}`;
    if (symbols?.length) {
      url += `&symbols=${symbols.join(",")}`;
    }

    const res = await fetch(url, {
      next: { revalidate: 3600 }, // 1h cache
    });

    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Belirli bir tarihteki kurları al
 */
export async function getHistoricalRates(
  date: string,
  base = "EUR",
  symbols?: string[]
): Promise<CurrencyRates | null> {
  try {
    let url = `${BASE_URL}/${date}?base=${base}`;
    if (symbols?.length) {
      url += `&symbols=${symbols.join(",")}`;
    }

    const res = await fetch(url, {
      next: { revalidate: 86400 }, // 24h cache
    });

    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Tarih aralığı için zaman serisi al (chart verisi)
 */
export async function getTimeSeries(
  startDate: string,
  endDate: string,
  base = "EUR",
  symbols?: string[]
): Promise<CurrencyTimeSeries | null> {
  try {
    let url = `${BASE_URL}/${startDate}..${endDate}?base=${base}`;
    if (symbols?.length) {
      url += `&symbols=${symbols.join(",")}`;
    }

    const res = await fetch(url, {
      next: { revalidate: 3600 }, // 1h cache
    });

    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Belirli bir para birimi çifti için chart verisi al
 * Örnek: getCurrencyTrend("EUR", "TRY", 30) → 30 günlük EUR/TRY trendi
 */
export async function getCurrencyTrend(
  base: string,
  target: string,
  days = 30
): Promise<CurrencyTimePoint[]> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  const data = await getTimeSeries(
    formatDate(startDate),
    formatDate(endDate),
    base,
    [target]
  );

  if (!data?.rates) return [];

  return Object.entries(data.rates)
    .map(([date, rates]) => ({
      date,
      rate: rates[target] ?? 0,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Döviz değişim yüzdesini hesapla
 */
export async function getCurrencyChange(
  base: string,
  target: string,
  days: number
): Promise<{ change: number; changeFormatted: string } | null> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const formatDate = (d: Date) => d.toISOString().split("T")[0];

  const [current, past] = await Promise.all([
    getLatestRates(base, [target]),
    getHistoricalRates(formatDate(startDate), base, [target]),
  ]);

  if (!current?.rates[target] || !past?.rates[target]) return null;

  const currentRate = current.rates[target];
  const pastRate = past.rates[target];
  const change = ((currentRate - pastRate) / pastRate) * 100;

  return {
    change: Math.round(change * 100) / 100,
    changeFormatted: `${change >= 0 ? "+" : ""}${change.toFixed(1)}%`,
  };
}

/**
 * Desteklenen para birimlerini listele
 */
export async function getSupportedCurrencies(): Promise<Record<string, string> | null> {
  try {
    const res = await fetch(`${BASE_URL}/currencies`, {
      next: { revalidate: 604800 }, // 1 hafta cache
    });

    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

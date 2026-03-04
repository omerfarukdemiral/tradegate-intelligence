const BASE_URL = "https://date.nager.at/api/v3";

export interface PublicHoliday {
  date: string; // "2026-01-01"
  localName: string;
  name: string;
  countryCode: string;
  fixed: boolean;
  global: boolean;
  types: string[]; // ["Public"]
}

export interface LongWeekend {
  startDate: string;
  endDate: string;
  dayCount: number;
  needBridgeDay: boolean;
}

/**
 * Belirli bir ülke ve yıl için resmi tatilleri al
 */
export async function getPublicHolidays(
  year: number,
  countryCode: string
): Promise<PublicHoliday[]> {
  try {
    const res = await fetch(
      `${BASE_URL}/PublicHolidays/${year}/${countryCode.toUpperCase()}`,
      { next: { revalidate: 604800 } } // 1 hafta cache
    );

    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

/**
 * Uzun hafta sonlarını al
 */
export async function getLongWeekends(
  year: number,
  countryCode: string
): Promise<LongWeekend[]> {
  try {
    const res = await fetch(
      `${BASE_URL}/LongWeekend/${year}/${countryCode.toUpperCase()}`,
      { next: { revalidate: 604800 } }
    );

    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

/**
 * Bugün belirtilen ülkede tatil mi kontrol et
 */
export async function isTodayHoliday(
  countryCode: string
): Promise<boolean> {
  try {
    const res = await fetch(
      `${BASE_URL}/IsTodayPublicHoliday/${countryCode.toUpperCase()}`
    );
    return res.status === 200;
  } catch {
    return false;
  }
}

/**
 * Desteklenen ülkeleri listele
 */
export async function getAvailableCountries(): Promise<
  { countryCode: string; name: string }[]
> {
  try {
    const res = await fetch(`${BASE_URL}/AvailableCountries`, {
      next: { revalidate: 604800 },
    });

    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

/**
 * Önümüzdeki N gün içindeki tatilleri al (filtrelenmiş)
 */
export async function getUpcomingHolidays(
  countryCode: string,
  withinDays = 90
): Promise<PublicHoliday[]> {
  const now = new Date();
  const year = now.getFullYear();

  // Bu yıl ve gelecek yılın tatillerini al
  const [thisYear, nextYear] = await Promise.all([
    getPublicHolidays(year, countryCode),
    getPublicHolidays(year + 1, countryCode),
  ]);

  const allHolidays = [...thisYear, ...nextYear];
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + withinDays);

  return allHolidays.filter((h) => {
    const hDate = new Date(h.date);
    return hDate >= now && hDate <= cutoff;
  });
}

/**
 * İki tarih arasındaki iş günlerini hesapla
 */
export async function getBusinessDays(
  countryCode: string,
  startDate: Date,
  endDate: Date
): Promise<number> {
  const year = startDate.getFullYear();
  const holidays = await getPublicHolidays(year, countryCode);
  const holidayDates = new Set(holidays.map((h) => h.date));

  let businessDays = 0;
  const current = new Date(startDate);

  while (current <= endDate) {
    const dayOfWeek = current.getDay();
    const dateStr = current.toISOString().split("T")[0];

    // Hafta sonu değilse ve tatil değilse
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidayDates.has(dateStr)) {
      businessDays++;
    }

    current.setDate(current.getDate() + 1);
  }

  return businessDays;
}

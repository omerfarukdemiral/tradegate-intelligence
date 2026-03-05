/**
 * Open-Meteo API — Hava durumu verisi (ücretsiz, API key gerektirmez)
 * https://open-meteo.com/
 *
 * Sevkiyat penceresi önerileri için hava durumu tahmini sağlar
 */

import { CAPITAL_COORDS } from "@/lib/data/capital-coordinates";

const BASE_URL = "https://api.open-meteo.com/v1/forecast";

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number; // mm
  windSpeed: number; // km/h
  weatherCode: number;
  weatherDesc: string;
}

export interface ShippingWindow {
  date: string;
  score: number; // 0-100 (100 = ideal)
  label: string; // "İdeal" | "Uygun" | "Riskli" | "Uygun Değil"
  reason: string;
}

export interface WeatherData {
  city: string;
  countryCode: string;
  forecast: DailyForecast[];
  shippingWindows: ShippingWindow[];
  bestDay: string | null;
  averageTemp: number;
}

// WMO hava durumu kodları → Türkçe açıklamalar
function getWeatherDescription(code: number): string {
  if (code === 0) return "Açık";
  if (code <= 3) return "Parçalı bulutlu";
  if (code <= 48) return "Sisli";
  if (code <= 55) return "Hafif yağmur";
  if (code <= 65) return "Yağmurlu";
  if (code <= 67) return "Dondurucu yağmur";
  if (code <= 75) return "Karlı";
  if (code <= 77) return "Kar taneleri";
  if (code <= 82) return "Sağanak";
  if (code <= 86) return "Kar sağanağı";
  if (code <= 99) return "Fırtına";
  return "Bilinmiyor";
}

function calculateShippingScore(
  precipitation: number,
  windSpeed: number,
  weatherCode: number
): { score: number; label: string; reason: string } {
  let score = 100;
  const reasons: string[] = [];

  // Yağış etkisi
  if (precipitation > 20) {
    score -= 40;
    reasons.push("yoğun yağış");
  } else if (precipitation > 10) {
    score -= 25;
    reasons.push("orta yağış");
  } else if (precipitation > 5) {
    score -= 10;
    reasons.push("hafif yağış");
  }

  // Rüzgar etkisi
  if (windSpeed > 60) {
    score -= 35;
    reasons.push("çok kuvvetli rüzgar");
  } else if (windSpeed > 40) {
    score -= 20;
    reasons.push("kuvvetli rüzgar");
  } else if (windSpeed > 25) {
    score -= 10;
    reasons.push("orta rüzgar");
  }

  // Fırtına/kar
  if (weatherCode >= 95) {
    score -= 30;
    reasons.push("fırtına riski");
  } else if (weatherCode >= 71) {
    score -= 15;
    reasons.push("kar/buzlanma");
  }

  score = Math.max(0, score);

  let label: string;
  if (score >= 80) label = "İdeal";
  else if (score >= 60) label = "Uygun";
  else if (score >= 40) label = "Riskli";
  else label = "Uygun Değil";

  const reason =
    reasons.length > 0
      ? reasons.join(", ")
      : "İyi hava koşulları";

  return { score, label, reason };
}

/**
 * Belirli bir ülke için 7 günlük hava tahmini ve sevkiyat penceresi analizi
 */
export async function getWeatherForecast(
  countryCode: string
): Promise<WeatherData | null> {
  const coords = CAPITAL_COORDS[countryCode.toUpperCase()];
  if (!coords) return null;

  try {
    const url = `${BASE_URL}?latitude=${coords.lat}&longitude=${coords.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,weather_code&timezone=auto&forecast_days=7`;

    const res = await fetch(url, {
      next: { revalidate: 3600 }, // 1 saat cache
    });

    if (!res.ok) return null;

    const json = await res.json();
    const daily = json.daily;

    if (!daily?.time) return null;

    const forecast: DailyForecast[] = daily.time.map(
      (date: string, i: number) => ({
        date,
        tempMax: daily.temperature_2m_max[i] ?? 0,
        tempMin: daily.temperature_2m_min[i] ?? 0,
        precipitation: daily.precipitation_sum[i] ?? 0,
        windSpeed: daily.wind_speed_10m_max[i] ?? 0,
        weatherCode: daily.weather_code[i] ?? 0,
        weatherDesc: getWeatherDescription(daily.weather_code[i] ?? 0),
      })
    );

    const shippingWindows: ShippingWindow[] = forecast.map((day) => {
      const { score, label, reason } = calculateShippingScore(
        day.precipitation,
        day.windSpeed,
        day.weatherCode
      );
      return { date: day.date, score, label, reason };
    });

    const bestWindow = shippingWindows.reduce(
      (best, w) => (w.score > best.score ? w : best),
      shippingWindows[0]
    );

    const avgTemp =
      forecast.reduce((sum, d) => sum + (d.tempMax + d.tempMin) / 2, 0) /
      forecast.length;

    return {
      city: coords.city,
      countryCode: countryCode.toUpperCase(),
      forecast,
      shippingWindows,
      bestDay: bestWindow?.date ?? null,
      averageTemp: Math.round(avgTemp * 10) / 10,
    };
  } catch {
    return null;
  }
}

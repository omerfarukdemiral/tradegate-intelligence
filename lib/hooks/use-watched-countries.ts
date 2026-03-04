"use client";

import { useLocalStorage } from "./use-local-storage";

export interface WatchedCountry {
  code: string;
  flag: string;
  name: string;
  currencyCode: string;
}

const DEFAULT_WATCHED: WatchedCountry[] = [
  { code: "DE", flag: "🇩🇪", name: "Almanya", currencyCode: "EUR" },
  { code: "IQ", flag: "🇮🇶", name: "Irak", currencyCode: "USD" },
  { code: "GB", flag: "🇬🇧", name: "İngiltere", currencyCode: "GBP" },
  { code: "IT", flag: "🇮🇹", name: "İtalya", currencyCode: "EUR" },
  { code: "AE", flag: "🇦🇪", name: "BAE", currencyCode: "USD" },
];

export function useWatchedCountries() {
  const [countries, setCountries, isHydrated] = useLocalStorage<
    WatchedCountry[]
  >("tg-watched-countries", DEFAULT_WATCHED);

  const addCountry = (country: WatchedCountry) => {
    setCountries((prev) => {
      if (prev.some((c) => c.code === country.code)) return prev;
      return [...prev, country];
    });
  };

  const removeCountry = (code: string) => {
    setCountries((prev) => prev.filter((c) => c.code !== code));
  };

  const isWatched = (code: string) => countries.some((c) => c.code === code);

  return { countries, addCountry, removeCountry, isWatched, isHydrated };
}

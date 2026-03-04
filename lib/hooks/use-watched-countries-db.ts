"use client";

import { useState, useEffect, useCallback, useTransition } from "react";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

interface WatchedCountry {
  code: string;
  name: string;
  flag: string;
  currencyCode: string;
}

/**
 * DB-backed watched countries hook.
 * Auth yoksa localStorage'a fallback yapar.
 */
export function useWatchedCountriesDB() {
  const { user } = useAuth();
  const [countries, setCountries] = useState<WatchedCountry[]>([]);
  const [loading, setLoading] = useState(true);
  const [, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!user) {
        try {
          const stored = localStorage.getItem("tg-watched-countries");
          if (!cancelled && stored) {
            startTransition(() => setCountries(JSON.parse(stored)));
          }
        } catch {
          // ignore
        }
        if (!cancelled) startTransition(() => setLoading(false));
        return;
      }

      try {
        const res = await fetch("/api/user/watched-countries");
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            startTransition(() => setCountries(data.countries));
          }
        }
      } catch {
        // ignore
      }

      if (!cancelled) startTransition(() => setLoading(false));
    }

    load();
    return () => { cancelled = true; };
  }, [user, startTransition]);

  const addCountry = useCallback(
    async (country: WatchedCountry) => {
      if (countries.some((c) => c.code === country.code)) return;

      const updated = [...countries, country];
      setCountries(updated);

      if (user) {
        const res = await fetch("/api/user/watched-countries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(country),
        });
        if (!res.ok) {
          // Revert optimistic update
          setCountries(countries);
          const data = await res.json().catch(() => null);
          if (data?.code === "PLAN_LIMIT") {
            toast.error(data.error);
          } else {
            toast.error("Ülke eklenirken bir hata oluştu");
          }
          return;
        }
      } else {
        localStorage.setItem("tg-watched-countries", JSON.stringify(updated));
      }
      toast.success(`${country.name} takip listesine eklendi`);
    },
    [countries, user]
  );

  const removeCountry = useCallback(
    async (code: string) => {
      const removed = countries.find((c) => c.code === code);
      const updated = countries.filter((c) => c.code !== code);
      setCountries(updated);

      if (user) {
        await fetch(`/api/user/watched-countries?code=${code}`, {
          method: "DELETE",
        });
      } else {
        localStorage.setItem("tg-watched-countries", JSON.stringify(updated));
      }
      if (removed) toast.success(`${removed.name} takipten çıkarıldı`);
    },
    [countries, user]
  );

  const isWatched = useCallback(
    (code: string) => countries.some((c) => c.code === code),
    [countries]
  );

  return {
    countries,
    addCountry,
    removeCountry,
    isWatched,
    loading,
    isHydrated: !loading,
  };
}

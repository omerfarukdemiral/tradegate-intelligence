"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Plus, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { WatchedCountry } from "@/lib/hooks/use-watched-countries";

interface SearchResult {
  code: string;
  name: string;
  flag: string;
  capital: string;
  region: string;
  currencyCode: string;
}

interface AddCountryDialogProps {
  onAdd: (country: WatchedCountry) => void;
  isWatched: (code: string) => boolean;
}

export function AddCountryDialog({ onAdd, isWatched }: AddCountryDialogProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `/api/countries/search?q=${encodeURIComponent(q)}`
      );
      if (res.ok) {
        const data = await res.json();
        setResults(data.results);
      }
    } catch {
      // Arama hatası
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), 300);
    return () => clearTimeout(timer);
  }, [query, search]);

  const handleAdd = (result: SearchResult) => {
    onAdd({
      code: result.code,
      flag: result.flag,
      name: result.name,
      currencyCode: result.currencyCode,
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-1.5 size-4" />
          Ülke Ekle
        </Button>
      </DialogTrigger>
      <DialogContent className="border-white/[0.08] bg-tg-slate sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-tg-snow">
            Ülke Ekle
          </DialogTitle>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tg-mist/50" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ülke adı veya kodu ara..."
            className="border-white/[0.08] bg-white/[0.03] pl-10 text-tg-cloud placeholder:text-tg-mist/40"
            autoFocus
          />
        </div>

        <div className="max-h-[300px] space-y-1 overflow-y-auto">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="size-5 animate-spin text-tg-emerald" />
            </div>
          )}

          {!loading && results.length === 0 && query.length >= 2 && (
            <div className="py-8 text-center text-sm text-tg-mist/50">
              Sonuç bulunamadı
            </div>
          )}

          {!loading && query.length < 2 && (
            <div className="py-8 text-center text-sm text-tg-mist/50">
              Aramak için en az 2 karakter yazın
            </div>
          )}

          {!loading &&
            results.map((result) => {
              const watched = isWatched(result.code);
              return (
                <button
                  key={result.code}
                  onClick={() => !watched && handleAdd(result)}
                  disabled={watched}
                  className="flex w-full items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3 text-left transition-colors hover:border-white/[0.08] hover:bg-white/[0.03] disabled:opacity-50"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{result.flag}</span>
                    <div>
                      <div className="text-sm font-medium text-tg-cloud">
                        {result.name}
                      </div>
                      <div className="text-[11px] text-tg-mist/50">
                        {result.capital} · {result.region} · {result.currencyCode}
                      </div>
                    </div>
                  </div>
                  {watched ? (
                    <Check className="size-4 text-tg-emerald" />
                  ) : (
                    <Plus className="size-4 text-tg-mist" />
                  )}
                </button>
              );
            })}
        </div>
      </DialogContent>
    </Dialog>
  );
}

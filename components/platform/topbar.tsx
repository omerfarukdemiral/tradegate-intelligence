"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Bell, Menu, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface TopbarProps {
  onMobileMenuToggle: () => void;
}

interface SearchResult {
  code: string;
  name: string;
  flag: string;
  capital: string;
  region: string;
  currencyCode: string;
}

export function Topbar({ onMobileMenuToggle }: TopbarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchQuery.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/countries/search?q=${encodeURIComponent(searchQuery)}`
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data.results);
          setShowDropdown(true);
        }
      } catch {
        // Arama hatası
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Dışarı tıklama ile kapat
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelect = (code: string) => {
    setShowDropdown(false);
    setSearchQuery("");
    router.push(`/ulke/${code}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && results.length > 0) {
      handleSelect(results[0].code);
    }
    if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-white/[0.06] bg-tg-ink px-4 lg:px-6">
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="text-tg-mist lg:hidden"
        onClick={onMobileMenuToggle}
      >
        <Menu className="size-5" />
      </Button>

      {/* Search */}
      <div className="relative flex-1 lg:max-w-md" ref={dropdownRef}>
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tg-mist/50" />
        {loading && (
          <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-tg-mist/50" />
        )}
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setShowDropdown(true)}
          placeholder="Ülke ara... (örn. Almanya, Irak)"
          className="h-10 border-white/[0.06] bg-white/[0.03] pl-10 text-sm text-tg-cloud placeholder:text-tg-mist/40"
        />

        {/* Dropdown */}
        {showDropdown && results.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-[280px] overflow-y-auto rounded-lg border border-white/[0.08] bg-tg-slate shadow-xl">
            {results.map((r) => (
              <button
                key={r.code}
                onClick={() => handleSelect(r.code)}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-white/[0.04]"
              >
                <span className="text-lg">{r.flag}</span>
                <div>
                  <div className="text-sm font-medium text-tg-cloud">
                    {r.name}
                  </div>
                  <div className="text-[11px] text-tg-mist/50">
                    {r.capital} · {r.region} · {r.currencyCode}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right section */}
      <div className="ml-4 flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="relative text-tg-mist hover:text-tg-cloud"
          onClick={() => router.push("/izleme")}
        >
          <Bell className="size-[18px]" />
          <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-tg-rose" />
        </Button>
      </div>
    </header>
  );
}

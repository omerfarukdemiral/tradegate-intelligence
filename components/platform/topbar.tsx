"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  Menu,
  Loader2,
  TrendingUp,
  Calendar,
  Shield,
  Globe,
  ArrowRight,
} from "lucide-react";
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

interface RecentAlert {
  id: string;
  type: "currency" | "holiday" | "risk" | "opportunity";
  title: string;
  severity: string;
  createdAt: string;
}

const ALERT_ICON = {
  currency: TrendingUp,
  holiday: Calendar,
  risk: Shield,
  opportunity: Globe,
};

const ALERT_COLOR = {
  currency: "text-tg-amber",
  holiday: "text-tg-violet",
  risk: "text-tg-rose",
  opportunity: "text-tg-emerald",
};

export function Topbar({ onMobileMenuToggle }: TopbarProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Notification state
  const [alertCount, setAlertCount] = useState(0);
  const [recentAlerts, setRecentAlerts] = useState<RecentAlert[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Search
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

  // Fetch unread alerts
  useEffect(() => {
    async function fetchUnread() {
      try {
        const res = await fetch("/api/user/alerts/unread");
        if (res.ok) {
          const data = await res.json();
          setAlertCount(data.count ?? 0);
          setRecentAlerts(data.recent ?? []);
        }
      } catch {
        // Silent fail
      }
    }
    fetchUnread();
    const interval = setInterval(fetchUnread, 5 * 60 * 1000); // 5 min
    return () => clearInterval(interval);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(e.target as Node)
      ) {
        setShowNotifications(false);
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

  const formatTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}dk`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}sa`;
    const days = Math.floor(hours / 24);
    return `${days}g`;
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

        {/* Search Dropdown */}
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
      <div className="ml-4 flex items-center gap-2" ref={notifRef}>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-tg-mist hover:text-tg-cloud"
          onClick={() => setShowNotifications(!showNotifications)}
        >
          <Bell className="size-[18px]" />
          {alertCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-tg-rose text-[9px] font-bold text-white">
              {alertCount > 9 ? "9+" : alertCount}
            </span>
          )}
        </Button>

        {/* Notification Dropdown */}
        {showNotifications && (
          <div className="absolute right-4 top-14 z-50 w-80 rounded-lg border border-white/[0.08] bg-tg-slate shadow-xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <span className="text-sm font-medium text-tg-cloud">Bildirimler</span>
              {alertCount > 0 && (
                <span className="rounded-full bg-tg-rose/15 px-2 py-0.5 text-[10px] font-semibold text-tg-rose">
                  {alertCount} yeni
                </span>
              )}
            </div>

            <div className="max-h-[320px] overflow-y-auto">
              {recentAlerts.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell className="mx-auto size-6 text-tg-mist/20" />
                  <p className="mt-2 text-xs text-tg-mist/50">Yeni bildirim yok</p>
                </div>
              ) : (
                recentAlerts.map((alert) => {
                  const Icon = ALERT_ICON[alert.type] || Globe;
                  const color = ALERT_COLOR[alert.type] || "text-tg-mist";
                  return (
                    <div
                      key={alert.id}
                      className="flex items-start gap-3 border-b border-white/[0.04] px-4 py-3 transition-colors hover:bg-white/[0.02]"
                    >
                      <Icon className={`mt-0.5 size-4 shrink-0 ${color}`} />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-tg-cloud line-clamp-2">
                          {alert.title}
                        </p>
                        <span className="text-[10px] text-tg-mist/40">
                          {formatTimeAgo(alert.createdAt)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <button
              onClick={() => {
                setShowNotifications(false);
                router.push("/izleme");
              }}
              className="flex w-full items-center justify-center gap-1.5 border-t border-white/[0.06] px-4 py-2.5 text-xs font-medium text-tg-emerald transition-colors hover:bg-white/[0.02]"
            >
              Tümünü Gör
              <ArrowRight className="size-3" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

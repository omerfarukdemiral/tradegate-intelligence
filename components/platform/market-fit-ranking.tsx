"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Target, Loader2, TrendingUp, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { SECTOR_LABELS } from "@/lib/sectors";

interface FitScoreData {
  countryCode: string;
  fitScore: {
    total: number;
    label: string;
    color: string;
  };
  market: {
    demand: {
      formatted: string;
    };
    turkeyShare: {
      sharePercent: number;
    };
  } | null;
}

interface CountryInfo {
  code: string;
  name: string;
  flag: string;
}

const SCORE_COLORS: Record<string, string> = {
  "tg-emerald": "#10B981",
  "tg-sky": "#0EA5E9",
  "tg-amber": "#F59E0B",
  "tg-rose": "#F43F5E",
};

export function MarketFitRanking({
  countries,
}: {
  countries: CountryInfo[];
}) {
  const { user } = useAuth();
  const [rankings, setRankings] = useState<(FitScoreData & CountryInfo)[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.profileCompleted || countries.length === 0) {
      setLoading(false);
      return;
    }

    async function fetchScores() {
      try {
        const results = await Promise.all(
          countries.slice(0, 10).map(async (c) => {
            try {
              const res = await fetch(`/api/market/${c.code}`);
              if (!res.ok) return null;
              const data = await res.json();
              return { ...c, ...data } as FitScoreData & CountryInfo;
            } catch {
              return null;
            }
          })
        );

        const valid = results
          .filter((r): r is FitScoreData & CountryInfo => r !== null)
          .sort((a, b) => b.fitScore.total - a.fitScore.total);

        setRankings(valid);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }

    fetchScores();
  }, [countries, user?.profileCompleted]);

  if (!user?.profileCompleted) return null;

  const sectorLabel = user.sector ? SECTOR_LABELS[user.sector] ?? "" : "";

  return (
    <Card className="border-white/[0.06] bg-tg-slate/50">
      <CardHeader className="flex-row items-center justify-between pb-4">
        <div className="flex items-center gap-2">
          <Target className="size-4 text-tg-violet" />
          <CardTitle className="text-base font-semibold text-tg-cloud">
            Pazar Uygunluk Sıralaması
          </CardTitle>
          {sectorLabel && (
            <Badge
              variant="outline"
              className="border-tg-violet/20 bg-tg-violet/10 text-[10px] text-tg-violet"
            >
              {sectorLabel}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="size-5 animate-spin text-tg-violet" />
          </div>
        ) : rankings.length === 0 ? (
          <div className="py-6 text-center">
            <Target className="mx-auto size-8 text-tg-mist/30" />
            <p className="mt-2 text-sm text-tg-mist">
              Sektörel skor hesaplanamadı
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {rankings.map((item, i) => (
              <Link
                key={item.code}
                href={`/ulke/${item.code}?tab=pazar`}
                className="group flex items-center gap-3 rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3 transition-colors hover:border-white/[0.08] hover:bg-white/[0.03]"
              >
                <span className="text-xs font-bold text-tg-mist">
                  #{i + 1}
                </span>
                <span className="text-xl">{item.flag}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium text-tg-cloud">
                    {item.name}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-tg-mist/50">
                    {item.market && (
                      <>
                        <span>{item.market.demand.formatted}</span>
                        <span>·</span>
                        <span className="text-tg-emerald">
                          TR %{item.market.turkeyShare.sharePercent.toFixed(1)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <span
                    className="font-serif text-lg font-bold"
                    style={{
                      color: SCORE_COLORS[item.fitScore.color] ?? "#94A3B8",
                    }}
                  >
                    {item.fitScore.total}
                  </span>
                  <span
                    className="text-[9px] font-medium"
                    style={{
                      color: SCORE_COLORS[item.fitScore.color] ?? "#94A3B8",
                    }}
                  >
                    {item.fitScore.label}
                  </span>
                </div>
                <ArrowRight className="size-3.5 text-tg-mist/20 transition-colors group-hover:text-tg-mist" />
              </Link>
            ))}
          </div>
        )}

        <div className="mt-3 flex items-center gap-2 text-[11px] text-tg-mist/50">
          <TrendingUp className="size-3" />
          Skor: Pazar büyüklüğü, büyüme, rekabet, risk, lojistik ve döviz verilerine göre hesaplanır
        </div>
      </CardContent>
    </Card>
  );
}

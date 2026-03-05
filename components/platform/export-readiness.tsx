"use client";

import { useState, useEffect } from "react";
import {
  Target,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import type { ReadinessResult } from "@/lib/export-readiness";

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ExportReadiness() {
  const { user } = useAuth();
  const [data, setData] = useState<ReadinessResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/dashboard/readiness")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setData(d);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="size-5 animate-spin text-tg-mist" />
        </CardContent>
      </Card>
    );
  }

  if (!data) return null;

  const levelColors: Record<string, string> = {
    "tg-emerald": "text-tg-emerald",
    "tg-sky": "text-tg-sky",
    "tg-amber": "text-tg-amber",
    "tg-rose": "text-tg-rose",
  };
  const levelBgs: Record<string, string> = {
    "tg-emerald": "bg-tg-emerald",
    "tg-sky": "bg-tg-sky",
    "tg-amber": "bg-tg-amber",
    "tg-rose": "bg-tg-rose",
  };

  return (
    <Card className="border-white/[0.06] bg-tg-slate/50">
      <CardHeader className="flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-tg-cloud">
          <Target className="size-4" />
          İhracat Hazırlık Skoru
        </CardTitle>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="rounded-md p-1 text-tg-mist/50 transition-colors hover:bg-white/[0.06]"
        >
          {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>
      </CardHeader>

      <CardContent className="space-y-4 pt-0">
        {/* Score Circle + Level */}
        <div className="flex items-center gap-5">
          {/* Circular Progress */}
          <div className="relative flex size-20 items-center justify-center">
            <svg className="size-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="6"
              />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                className={`${levelBgs[data.levelColor]?.replace("bg-", "stroke-") ?? "stroke-tg-sky"}`}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${(data.percentage / 100) * 213.6} 213.6`}
                style={{ transition: "stroke-dasharray 0.8s ease-out" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`font-serif text-xl font-bold ${levelColors[data.levelColor] ?? "text-tg-sky"}`}>
                {data.percentage}
              </span>
              <span className="text-[8px] text-tg-mist/50">/ 100</span>
            </div>
          </div>

          <div className="flex-1">
            <Badge
              variant="outline"
              className={`border-0 bg-${data.levelColor}/15 text-xs font-semibold ${levelColors[data.levelColor] ?? "text-tg-sky"}`}
            >
              {data.level}
            </Badge>
            <p className="mt-1.5 text-xs text-tg-mist/60">
              {data.totalScore} / {data.maxScore} puan
            </p>

            {/* Category mini-bars */}
            <div className="mt-2 space-y-1">
              {data.categories.map((cat) => (
                <div key={cat.id} className="flex items-center gap-2">
                  <span className="w-24 truncate text-[10px] text-tg-mist/50">{cat.label}</span>
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className={`h-full rounded-full ${levelBgs[data.levelColor] ?? "bg-tg-sky"} transition-all duration-500`}
                      style={{ width: `${cat.maxScore > 0 ? (cat.score / cat.maxScore) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-[10px] text-tg-mist/40">
                    {cat.score}/{cat.maxScore}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Next Steps */}
        {data.nextSteps.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-tg-mist/50">
              Sonraki Adımlar
            </div>
            {data.nextSteps.map((step, i) => (
              <div
                key={i}
                className="flex items-start gap-2 rounded-md border border-white/[0.04] bg-white/[0.015] px-3 py-2"
              >
                <ArrowRight className="mt-0.5 size-3 shrink-0 text-tg-sky" />
                <p className="text-[11px] leading-relaxed text-tg-cloud/70">{step}</p>
              </div>
            ))}
          </div>
        )}

        {/* Expanded — Full Category Detail */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            expanded ? "max-h-[1000px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="space-y-4 pt-2">
            {data.categories.map((cat) => (
              <div key={cat.id}>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-tg-cloud">{cat.label}</span>
                  <span className="text-[10px] text-tg-mist/50">
                    {cat.score}/{cat.maxScore}
                  </span>
                </div>
                <p className="mb-2 text-[10px] text-tg-mist/40">{cat.description}</p>
                <div className="space-y-1">
                  {cat.items.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 text-[11px]"
                    >
                      {item.done ? (
                        <CheckCircle2 className="size-3.5 shrink-0 text-tg-emerald" />
                      ) : (
                        <Circle className="size-3.5 shrink-0 text-tg-mist/30" />
                      )}
                      <span
                        className={
                          item.done
                            ? "text-tg-cloud/60 line-through"
                            : "text-tg-cloud/80"
                        }
                      >
                        {item.label}
                      </span>
                      <span className="ml-auto text-[9px] text-tg-mist/40">
                        +{item.points}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

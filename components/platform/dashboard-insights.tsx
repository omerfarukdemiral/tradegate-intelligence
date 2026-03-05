"use client";

import { useState, useEffect } from "react";
import { TrendingUp, Calendar, Shield, Sparkles, Lightbulb, Sun } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";

interface Insight {
  type: "currency" | "holiday" | "risk" | "opportunity" | "tip" | "seasonal";
  severity: "critical" | "warning" | "info" | "positive";
  title: string;
  value: string;
  description: string;
}

const ICON_MAP: Record<string, typeof TrendingUp> = {
  currency: TrendingUp,
  holiday: Calendar,
  risk: Shield,
  opportunity: Sparkles,
  tip: Lightbulb,
  seasonal: Sun,
};

const SEVERITY_COLORS: Record<string, { icon: string; value: string; bg: string }> = {
  critical: { icon: "text-tg-rose", value: "text-tg-rose", bg: "bg-tg-rose/10" },
  warning: { icon: "text-tg-amber", value: "text-tg-amber", bg: "bg-tg-amber/10" },
  info: { icon: "text-tg-sky", value: "text-tg-sky", bg: "bg-tg-sky/10" },
  positive: { icon: "text-tg-emerald", value: "text-tg-emerald", bg: "bg-tg-emerald/10" },
};

export function DashboardInsights() {
  const { user } = useAuth();
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    fetch("/api/dashboard/insights")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.insights) setInsights(data.insights);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <div>
        <h2 className="mb-3 font-serif text-lg font-medium text-tg-snow">
          Anlık Görünüm
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="border-white/[0.06] bg-tg-slate/50">
              <CardContent className="flex items-start gap-3 p-4">
                <div className="size-9 animate-pulse rounded-lg bg-white/[0.05]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-white/[0.05]" />
                  <div className="h-5 w-36 animate-pulse rounded bg-white/[0.05]" />
                  <div className="h-3 w-48 animate-pulse rounded bg-white/[0.05]" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (insights.length === 0) return null;

  return (
    <div>
      <h2 className="mb-3 font-serif text-lg font-medium text-tg-snow">
        Anlık Görünüm
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {insights.map((insight, i) => {
          const Icon = ICON_MAP[insight.type];
          const colors = SEVERITY_COLORS[insight.severity] ?? SEVERITY_COLORS.info;

          return (
            <Card
              key={`${insight.type}-${i}`}
              className="border-white/[0.06] bg-tg-slate/50 transition-colors hover:border-white/[0.1]"
            >
              <CardContent className="flex items-start gap-3 p-4">
                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${colors.bg}`}
                >
                  <Icon className={`size-4.5 ${colors.icon}`} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-tg-mist">{insight.title}</div>
                  <div className={`mt-0.5 font-serif text-base font-semibold leading-tight ${colors.value}`}>
                    {insight.value}
                  </div>
                  <div className="mt-1 text-xs leading-relaxed text-tg-mist/60">
                    {insight.description}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

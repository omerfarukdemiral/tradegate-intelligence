"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Calendar,
  Shield,
  Globe,
  Settings,
  ArrowRight,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";

interface WeeklyAction {
  id: string;
  priority: "high" | "medium" | "low";
  category: string;
  title: string;
  description: string;
  actionLabel: string;
  actionUrl: string;
}

const CATEGORY_ICON: Record<string, typeof Globe> = {
  currency: TrendingUp,
  holiday: Calendar,
  risk: Shield,
  trade: Globe,
  opportunity: Globe,
  setup: Settings,
};

const PRIORITY_STYLE = {
  high: {
    border: "border-l-tg-rose",
    dot: "bg-tg-rose",
    label: "Acil",
    labelColor: "text-tg-rose bg-tg-rose/10",
  },
  medium: {
    border: "border-l-tg-amber",
    dot: "bg-tg-amber",
    label: "Önemli",
    labelColor: "text-tg-amber bg-tg-amber/10",
  },
  low: {
    border: "border-l-tg-sky",
    dot: "bg-tg-sky",
    label: "Öneri",
    labelColor: "text-tg-sky bg-tg-sky/10",
  },
};

export function WeeklyActions() {
  const { user } = useAuth();
  const [actions, setActions] = useState<WeeklyAction[]>([]);
  const [greeting, setGreeting] = useState("");
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;

    fetch("/api/dashboard/weekly-actions")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setActions(data.actions ?? []);
          setGreeting(data.greeting ?? "");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) {
    return (
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <div className="size-8 animate-pulse rounded-lg bg-white/[0.05]" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-48 animate-pulse rounded bg-white/[0.05]" />
              <div className="h-3 w-64 animate-pulse rounded bg-white/[0.05]" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const visibleActions = actions.filter((a) => !dismissed.has(a.id));

  if (visibleActions.length === 0) {
    return (
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardContent className="flex items-center gap-3 p-6">
          <div className="flex size-10 items-center justify-center rounded-lg bg-tg-emerald/10">
            <CheckCircle2 className="size-5 text-tg-emerald" />
          </div>
          <div>
            <p className="text-sm font-medium text-tg-cloud">
              {greeting}, tüm aksiyonlar tamam!
            </p>
            <p className="text-xs text-tg-mist/60">
              Portföyünüz güncel. Yeni gelişmelerde sizi bilgilendireceğiz.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-white/[0.06] bg-tg-slate/50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-tg-cloud">
          <Zap className="size-4 text-tg-amber" />
          Bu Hafta Yapılacaklar
          <span className="ml-auto rounded-full bg-tg-amber/15 px-2 py-0.5 text-[10px] font-semibold text-tg-amber">
            {visibleActions.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 pt-0">
        {visibleActions.map((action) => {
          const Icon = CATEGORY_ICON[action.category] || Globe;
          const style = PRIORITY_STYLE[action.priority];

          return (
            <div
              key={action.id}
              className={`group rounded-lg border border-l-2 border-white/[0.04] bg-white/[0.015] px-4 py-3 transition-colors hover:bg-white/[0.03] ${style.border}`}
            >
              <div className="flex items-start gap-3">
                <Icon className="mt-0.5 size-4 shrink-0 text-tg-mist/60" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-tg-cloud">
                      {action.title}
                    </span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-semibold ${style.labelColor}`}
                    >
                      {style.label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-tg-mist/60">
                    {action.description}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <Link
                      href={action.actionUrl}
                      className="flex items-center gap-1 text-xs font-medium text-tg-emerald hover:underline"
                    >
                      {action.actionLabel}
                      <ArrowRight className="size-3" />
                    </Link>
                    <button
                      onClick={() =>
                        setDismissed((prev) => new Set([...prev, action.id]))
                      }
                      className="text-[10px] text-tg-mist/40 opacity-0 transition-opacity hover:text-tg-mist group-hover:opacity-100"
                    >
                      Kapat
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

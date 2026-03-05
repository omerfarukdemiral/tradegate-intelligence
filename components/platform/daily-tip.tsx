"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  TrendingUp,
  Truck,
  Globe,
  Scale,
  Banknote,
  Laptop,
  Lightbulb,
} from "lucide-react";

interface DailyTip {
  id: number;
  category: string;
  title: string;
  content: string;
  icon: string;
}

const ICON_MAP: Record<string, typeof FileText> = {
  FileText,
  TrendingUp,
  Truck,
  Globe,
  Scale,
  Banknote,
  Laptop,
};

export function DailyTip() {
  const [tip, setTip] = useState<DailyTip | null>(null);

  useEffect(() => {
    import("@/lib/data/daily-tips").then((mod) => {
      setTip(mod.getTodaysTip());
    }).catch(() => {});
  }, []);

  if (!tip) return null;

  const Icon = ICON_MAP[tip.icon] ?? Lightbulb;

  return (
    <div className="rounded-lg border border-tg-violet/15 bg-tg-violet/[0.03] p-4">
      <div className="flex items-start gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-tg-violet/10">
          <Icon className="size-4 text-tg-violet" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Lightbulb className="size-3 text-tg-violet/60" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-tg-violet/60">
              Günün İpucu
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-tg-cloud">{tip.title}</p>
          <p className="mt-0.5 text-xs text-tg-mist/60">{tip.content}</p>
        </div>
      </div>
    </div>
  );
}

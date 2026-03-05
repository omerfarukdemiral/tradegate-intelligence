"use client";

import { useState } from "react";
import {
  Scale,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { INCOTERMS, getRecommendedIncoterm, type IncotermRule } from "@/lib/data/incoterms";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface IncotermsSheetProps {
  exportExperience?: string | null;
  transportMode?: "deniz" | "kara" | "hava";
}

// ---------------------------------------------------------------------------
// Incoterm Card
// ---------------------------------------------------------------------------

function IncotermCard({
  rule,
  isRecommended,
  isSelected,
  onSelect,
}: {
  rule: IncotermRule;
  isRecommended: boolean;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const complexityColor =
    rule.complexity === "Basit"
      ? "border-tg-emerald/30 bg-tg-emerald/10 text-tg-emerald"
      : rule.complexity === "Orta"
        ? "border-tg-amber/30 bg-tg-amber/10 text-tg-amber"
        : "border-tg-rose/30 bg-tg-rose/10 text-tg-rose";

  return (
    <div
      className={`rounded-lg border transition-colors ${
        isSelected
          ? "border-tg-sky/30 bg-tg-sky/[0.04]"
          : "border-white/[0.04] bg-white/[0.015]"
      }`}
    >
      {/* Header */}
      <button
        type="button"
        onClick={onSelect}
        className="flex w-full items-start gap-3 p-3 text-left"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-tg-snow">{rule.code}</span>
            <span className="text-xs text-tg-mist/60">{rule.name}</span>
            <Badge variant="outline" className={`text-[9px] font-semibold ${complexityColor}`}>
              {rule.complexity}
            </Badge>
            {isRecommended && (
              <Badge variant="outline" className="border-tg-emerald/30 bg-tg-emerald/10 text-[9px] font-semibold text-tg-emerald">
                Önerilen
              </Badge>
            )}
          </div>
          <p className="text-[11px] text-tg-cloud/70">{rule.nameTr}</p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
          className="mt-0.5 shrink-0 rounded p-1 text-tg-mist/50 transition-colors hover:bg-white/[0.06]"
        >
          {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        </button>
      </button>

      {/* Cost Distribution Bar */}
      <div className="px-3 pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full bg-tg-sky transition-all duration-300"
              style={{ width: `${rule.sellerCostPercent}%` }}
            />
            <div
              className="h-full bg-tg-amber transition-all duration-300"
              style={{ width: `${100 - rule.sellerCostPercent}%` }}
            />
          </div>
        </div>
        <div className="mt-1 flex justify-between text-[9px]">
          <span className="text-tg-sky">Satıcı %{rule.sellerCostPercent}</span>
          <span className="text-tg-amber">Alıcı %{100 - rule.sellerCostPercent}</span>
        </div>
      </div>

      {/* Expanded Detail */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          expanded ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="space-y-3 border-t border-white/[0.04] px-3 pb-4 pt-3">
          <p className="text-xs leading-relaxed text-tg-cloud/80">{rule.description}</p>

          {/* Risk Transfer */}
          <div className="flex items-start gap-2 rounded-md bg-white/[0.02] px-3 py-2">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-tg-amber/70" />
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-tg-mist/50">
                Risk Geçiş Noktası
              </span>
              <p className="mt-0.5 text-xs text-tg-cloud/70">{rule.riskTransfer}</p>
            </div>
          </div>

          {/* Responsibilities */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-tg-sky/70">
                Satıcı Öder
              </div>
              <div className="space-y-1">
                {rule.sellerPays.map((item, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[11px] text-tg-cloud/70">
                    <CheckCircle2 className="size-3 shrink-0 text-tg-sky/50" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-tg-amber/70">
                Alıcı Öder
              </div>
              <div className="space-y-1">
                {rule.buyerPays.map((item, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[11px] text-tg-cloud/70">
                    <ArrowRight className="size-3 shrink-0 text-tg-amber/50" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Transport Mode + Recommendation */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="border-white/[0.08] text-[9px] text-tg-mist/70">
                {rule.transportMode}
              </Badge>
            </div>
            <div className="rounded-md border border-tg-emerald/10 bg-tg-emerald/[0.04] px-3 py-2">
              <p className="text-[11px] leading-relaxed text-tg-cloud/70">
                {rule.recommendation}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Comparison View
// ---------------------------------------------------------------------------

function ComparisonView({
  termA,
  termB,
}: {
  termA: IncotermRule;
  termB: IncotermRule;
}) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
      <div className="mb-3 flex items-center justify-center gap-3 text-sm">
        <Badge variant="outline" className="border-tg-sky/30 bg-tg-sky/10 font-bold text-tg-sky">
          {termA.code}
        </Badge>
        <span className="text-tg-mist/40">vs</span>
        <Badge variant="outline" className="border-tg-amber/30 bg-tg-amber/10 font-bold text-tg-amber">
          {termB.code}
        </Badge>
      </div>

      <div className="space-y-3">
        <CompareRow
          label="Satıcı Maliyet Payı"
          valueA={`%${termA.sellerCostPercent}`}
          valueB={`%${termB.sellerCostPercent}`}
        />
        <CompareRow
          label="Karmaşıklık"
          valueA={termA.complexity}
          valueB={termB.complexity}
        />
        <CompareRow
          label="Risk Geçişi"
          valueA={termA.riskTransfer}
          valueB={termB.riskTransfer}
        />
        <CompareRow
          label="Taşıma Modu"
          valueA={termA.transportMode}
          valueB={termB.transportMode}
        />
        <CompareRow
          label="Satıcı Sorumluluk"
          valueA={`${termA.sellerPays.length} kalem`}
          valueB={`${termB.sellerPays.length} kalem`}
        />
      </div>
    </div>
  );
}

function CompareRow({ label, valueA, valueB }: { label: string; valueA: string; valueB: string }) {
  return (
    <div className="grid grid-cols-[1fr_80px_80px] items-center gap-2">
      <span className="text-[11px] text-tg-mist/60">{label}</span>
      <span className="text-center text-[11px] font-medium text-tg-sky">{valueA}</span>
      <span className="text-center text-[11px] font-medium text-tg-amber">{valueB}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function IncotermsSheet({
  exportExperience,
  transportMode = "deniz",
}: IncotermsSheetProps) {
  const recommended = getRecommendedIncoterm(exportExperience ?? null, transportMode);
  const [selected, setSelected] = useState<string[]>([recommended]);

  const selectedRules = INCOTERMS.filter((r) => selected.includes(r.code));

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-white/[0.08] bg-white/[0.03] text-tg-cloud hover:bg-white/[0.06]"
        >
          <Scale className="mr-1.5 size-4" />
          Incoterms
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex w-full flex-col overflow-hidden border-white/[0.06] bg-tg-ink sm:max-w-lg"
        showCloseButton
      >
        {/* Header */}
        <SheetHeader className="shrink-0 border-b border-white/[0.06] px-5 pb-4 pt-5">
          <SheetTitle className="pr-8 font-serif text-lg text-tg-snow">
            Incoterms 2020 Karşılaştırma
          </SheetTitle>
          <SheetDescription className="text-xs text-tg-mist/70">
            Teslim şekilleri arasındaki maliyet ve sorumluluk dağılımını karşılaştırın.
            Karşılaştırmak için 2 terim seçin.
          </SheetDescription>
        </SheetHeader>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 pb-6 pt-4">
          <div className="space-y-5">
            {/* Comparison (when 2 selected) */}
            {selectedRules.length === 2 && (
              <ComparisonView termA={selectedRules[0]} termB={selectedRules[1]} />
            )}

            {/* All Incoterms */}
            <div className="space-y-2">
              {INCOTERMS.map((rule) => (
                <IncotermCard
                  key={rule.code}
                  rule={rule}
                  isRecommended={rule.code === recommended}
                  isSelected={selected.includes(rule.code)}
                  onSelect={() => {
                    setSelected((prev) => {
                      if (prev.includes(rule.code)) {
                        return prev.filter((c) => c !== rule.code);
                      }
                      // Max 2 for comparison
                      const next = [...prev, rule.code];
                      return next.length > 2 ? next.slice(1) : next;
                    });
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

"use client";

import { useState, useMemo } from "react";
import {
  FileCheck2,
  Download,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Clock,
  Banknote,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  getRequiredDocuments,
  getCategoryLabel,
  getCategoryDescription,
  type ExportDocument,
} from "@/lib/data/export-documents";
import { generateChecklistPdf } from "@/lib/pdf/generate-checklist";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface DocumentChecklistSheetProps {
  countryCode: string;
  countryName: string;
  region: string;
  isEU?: boolean;
  hasSTA?: boolean;
  hsCode?: string;
}

// ---------------------------------------------------------------------------
// Category styling
// ---------------------------------------------------------------------------

const CATEGORY_STYLES: Record<
  ExportDocument["category"],
  { badge: string; border: string }
> = {
  zorunlu: {
    badge: "border-tg-rose/30 bg-tg-rose/10 text-tg-rose",
    border: "border-tg-rose/10",
  },
  kosula_bagli: {
    badge: "border-tg-amber/30 bg-tg-amber/10 text-tg-amber",
    border: "border-tg-amber/10",
  },
  tavsiye: {
    badge: "border-tg-sky/30 bg-tg-sky/10 text-tg-sky",
    border: "border-tg-sky/10",
  },
};

// ---------------------------------------------------------------------------
// Document Card
// ---------------------------------------------------------------------------

function DocumentCard({
  doc,
  checked,
  onToggle,
}: {
  doc: ExportDocument;
  checked: boolean;
  onToggle: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const style = CATEGORY_STYLES[doc.category];

  return (
    <div
      className={`rounded-lg border border-white/[0.04] bg-white/[0.015] transition-colors ${
        checked ? "border-tg-emerald/20 bg-tg-emerald/[0.03]" : ""
      }`}
    >
      {/* Header row */}
      <div className="flex items-start gap-3 p-3">
        <div className="mt-0.5">
          <Checkbox
            checked={checked}
            onCheckedChange={onToggle}
            className="border-white/20 data-[state=checked]:border-tg-emerald data-[state=checked]:bg-tg-emerald"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-semibold ${
                checked ? "text-tg-emerald line-through opacity-70" : "text-tg-snow"
              }`}
            >
              {doc.name}
            </span>
            <Badge
              variant="outline"
              className={`text-[9px] font-semibold ${style.badge}`}
            >
              {getCategoryLabel(doc.category)}
            </Badge>
          </div>
          <p className="mt-0.5 text-[11px] text-tg-mist/60">({doc.nameEn})</p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-0.5 shrink-0 rounded p-1 text-tg-mist/50 transition-colors hover:bg-white/[0.06] hover:text-tg-cloud"
          aria-label={expanded ? "Daralt" : "Genişlet"}
        >
          {expanded ? (
            <ChevronUp className="size-4" />
          ) : (
            <ChevronDown className="size-4" />
          )}
        </button>
      </div>

      {/* Expanded content */}
      <div
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          expanded ? "max-h-[800px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="space-y-4 border-t border-white/[0.04] px-3 pb-4 pt-3">
          {/* Description */}
          <p className="text-xs leading-relaxed text-tg-cloud/80">
            {doc.description}
          </p>

          {/* Fields */}
          {doc.fields.length > 0 && (
            <div>
              <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-tg-mist/60">
                Gerekli Alanlar
              </h4>
              <ol className="space-y-1">
                {doc.fields.map((field, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-tg-cloud/70"
                  >
                    <span className="mt-px w-4 shrink-0 text-right text-[10px] font-medium text-tg-mist/40">
                      {i + 1}.
                    </span>
                    <span>{field}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Where to get */}
          <div className="flex items-start gap-2 rounded-md bg-white/[0.02] px-3 py-2">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-tg-sky/70" />
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-tg-mist/50">
                Nereden Alınır
              </span>
              <p className="mt-0.5 text-xs text-tg-cloud/70">{doc.whereToGet}</p>
            </div>
          </div>

          {/* Time & Cost */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-1.5 text-xs">
              <Clock className="size-3.5 text-tg-mist/50" />
              <span className="text-tg-mist/60">Süre:</span>
              <span className="font-medium text-tg-cloud/70">
                {doc.estimatedTime}
              </span>
            </div>
            {doc.cost && (
              <div className="flex items-center gap-1.5 text-xs">
                <Banknote className="size-3.5 text-tg-mist/50" />
                <span className="text-tg-mist/60">Maliyet:</span>
                <span className="font-medium text-tg-cloud/70">{doc.cost}</span>
              </div>
            )}
          </div>

          {/* Tips */}
          {doc.tips.length > 0 && (
            <div className="space-y-2">
              {doc.tips.map((tip, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-md border border-tg-amber/10 bg-tg-amber/[0.04] px-3 py-2"
                >
                  <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-tg-amber/70" />
                  <p className="text-[11px] leading-relaxed text-tg-cloud/70">
                    {tip}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export function DocumentChecklistSheet({
  countryCode,
  countryName,
  region,
  isEU,
  hasSTA,
  hsCode,
}: DocumentChecklistSheetProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const documents = useMemo(
    () => getRequiredDocuments(region, hsCode, isEU, hasSTA),
    [region, hsCode, isEU, hasSTA]
  );

  // Group documents by category
  const grouped = useMemo(() => {
    const categories: ExportDocument["category"][] = [
      "zorunlu",
      "kosula_bagli",
      "tavsiye",
    ];
    const map = new Map<ExportDocument["category"], ExportDocument[]>();
    for (const cat of categories) {
      const docs = documents.filter((d) => d.category === cat);
      if (docs.length > 0) {
        map.set(cat, docs);
      }
    }
    return map;
  }, [documents]);

  const total = documents.length;
  const completed = checkedIds.length;
  const progressPct = total > 0 ? (completed / total) * 100 : 0;

  function toggleDoc(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handlePdfDownload() {
    generateChecklistPdf({
      countryName,
      countryCode,
      documents,
      checkedIds,
      hsCode,
    });
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-white/[0.08] bg-white/[0.03] text-tg-cloud hover:bg-white/[0.06]"
        >
          <FileCheck2 className="mr-1.5 size-4" />
          Belge Kontrol Listesi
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
            {countryName} İhracat Belgeleri
          </SheetTitle>
          <SheetDescription className="text-xs text-tg-mist/70">
            Bu ülkeye ihracat için gerekli belgelerin tam listesi
          </SheetDescription>

          {/* Progress bar */}
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs text-tg-cloud">
                <CheckCircle2 className="size-3.5 text-tg-emerald" />
                {completed} / {total} tamamlandı
              </span>
              <span className="text-[10px] font-medium text-tg-mist/50">
                %{Math.round(progressPct)}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-tg-emerald transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </SheetHeader>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 pb-6 pt-4">
          <div className="space-y-6">
            {Array.from(grouped.entries()).map(([category, docs]) => (
              <div key={category} className="space-y-3">
                {/* Category header */}
                <div>
                  <h3 className="text-sm font-semibold text-tg-snow">
                    {getCategoryLabel(category)}
                    <span className="ml-2 text-[11px] font-normal text-tg-mist/50">
                      ({docs.length} belge)
                    </span>
                  </h3>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-tg-mist/60">
                    {getCategoryDescription(category)}
                  </p>
                </div>

                {/* Document cards */}
                <div className="space-y-2">
                  {docs.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      doc={doc}
                      checked={checkedIds.includes(doc.id)}
                      onToggle={() => toggleDoc(doc.id)}
                    />
                  ))}
                </div>
              </div>
            ))}

            {documents.length === 0 && (
              <div className="flex h-40 flex-col items-center justify-center gap-2">
                <FileCheck2 className="size-8 text-tg-mist/30" />
                <p className="text-sm text-tg-mist">
                  Bu konfigürasyona uygun belge bulunamadı.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <SheetFooter className="shrink-0 border-t border-white/[0.06] px-5 py-4">
          <Button
            onClick={handlePdfDownload}
            className="w-full bg-tg-emerald text-white hover:bg-tg-emerald/90"
          >
            <Download className="mr-2 size-4" />
            PDF İndir
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

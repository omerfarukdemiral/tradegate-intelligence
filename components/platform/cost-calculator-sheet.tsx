"use client";

import { useState, useMemo } from "react";
import {
  Calculator,
  ChevronRight,
  Package,
  Truck,
  Ship,
  Plane,
  Train,
  Shield,
  FileText,
  ArrowRight,
  DollarSign,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  calculateExportCost,
  getContainerTypes,
  getAvailableModes,
  formatUSD,
  type CostCalculatorInput,
} from "@/lib/cost-calculator";
import type { FreightRate } from "@/lib/data/shipping-costs";
import { INCOTERMS, getRecommendedIncoterm } from "@/lib/data/incoterms";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface CostCalculatorSheetProps {
  countryCode: string;
  countryName: string;
  dutyRate?: number;
  exportExperience?: string | null;
}

// ---------------------------------------------------------------------------
// Mode icons
// ---------------------------------------------------------------------------

const MODE_ICONS: Record<string, React.ReactNode> = {
  Denizyolu: <Ship className="size-4" />,
  Karayolu: <Truck className="size-4" />,
  Havayolu: <Plane className="size-4" />,
  Demiryolu: <Train className="size-4" />,
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CostCalculatorSheet({
  countryCode,
  countryName,
  dutyRate,
  exportExperience,
}: CostCalculatorSheetProps) {
  const availableModes = useMemo(() => getAvailableModes(countryCode), [countryCode]);
  const defaultMode = availableModes[0] ?? "Denizyolu";

  const [productValue, setProductValue] = useState(10000);
  const [shippingMode, setShippingMode] = useState(defaultMode);
  const [containerType, setContainerType] = useState("20ft");
  const [weightKg, setWeightKg] = useState(1000);
  const [volumeCbm, setVolumeCbm] = useState(5);
  const [incoterm, setIncoterm] = useState(() => {
    const mode = defaultMode === "Denizyolu" ? "deniz" : "kara";
    return getRecommendedIncoterm(exportExperience ?? null, mode);
  });
  const [calculated, setCalculated] = useState(false);

  const containerTypes = useMemo(() => getContainerTypes(shippingMode), [shippingMode]);

  const result = useMemo(() => {
    if (!calculated) return null;
    const input: CostCalculatorInput = {
      countryCode,
      productValue,
      shippingMode: shippingMode as CostCalculatorInput["shippingMode"],
      containerType: containerType as CostCalculatorInput["containerType"],
      weightKg,
      volumeCbm,
      dutyRateOverride: dutyRate,
      incoterm,
    };
    return calculateExportCost(input);
  }, [calculated, countryCode, productValue, shippingMode, containerType, weightKg, volumeCbm, dutyRate, incoterm]);

  function handleCalculate() {
    setCalculated(true);
  }

  function handleModeChange(mode: FreightRate["mode"]) {
    setShippingMode(mode);
    const types = getContainerTypes(mode);
    if (types.length > 0) setContainerType(types[0].value);
    setCalculated(false);
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-white/[0.08] bg-white/[0.03] text-tg-cloud hover:bg-white/[0.06]"
        >
          <Calculator className="mr-1.5 size-4" />
          Maliyet Hesapla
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
            İhracat Maliyet Hesaplayıcı
          </SheetTitle>
          <SheetDescription className="text-xs text-tg-mist/70">
            {countryName} için toplam ihracat maliyetinizi (landed cost) hesaplayın
          </SheetDescription>
        </SheetHeader>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-5 pb-6 pt-4">
          <div className="space-y-5">
            {/* ═══ Ürün Bedeli ═══ */}
            <div>
              <Label className="text-xs text-tg-mist">Ürün Bedeli (USD)</Label>
              <div className="relative mt-1.5">
                <DollarSign className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-tg-mist/50" />
                <Input
                  type="number"
                  value={productValue}
                  onChange={(e) => {
                    setProductValue(Number(e.target.value));
                    setCalculated(false);
                  }}
                  className="border-white/[0.08] bg-white/[0.03] pl-9 text-tg-snow"
                  min={100}
                  step={1000}
                />
              </div>
            </div>

            {/* ═══ Taşıma Modu ═══ */}
            <div>
              <Label className="text-xs text-tg-mist">Taşıma Modu</Label>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {availableModes.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleModeChange(mode)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${
                      shippingMode === mode
                        ? "border-tg-sky/40 bg-tg-sky/10 text-tg-sky"
                        : "border-white/[0.06] bg-white/[0.02] text-tg-mist hover:border-white/[0.12]"
                    }`}
                  >
                    {MODE_ICONS[mode]}
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* ═══ Konteyner Tipi ═══ */}
            <div>
              <Label className="text-xs text-tg-mist">Yükleme Tipi</Label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {containerTypes.map((ct) => (
                  <button
                    key={ct.value}
                    type="button"
                    onClick={() => {
                      setContainerType(ct.value);
                      setCalculated(false);
                    }}
                    className={`rounded-md border px-3 py-1.5 text-xs transition-colors ${
                      containerType === ct.value
                        ? "border-tg-emerald/40 bg-tg-emerald/10 text-tg-emerald"
                        : "border-white/[0.06] bg-white/[0.02] text-tg-mist hover:border-white/[0.12]"
                    }`}
                  >
                    {ct.label}
                  </button>
                ))}
              </div>
            </div>

            {/* ═══ Ağırlık / Hacim (LCL/Air) ═══ */}
            {(containerType === "lcl" || containerType === "air") && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-tg-mist">Ağırlık (kg)</Label>
                  <Input
                    type="number"
                    value={weightKg}
                    onChange={(e) => {
                      setWeightKg(Number(e.target.value));
                      setCalculated(false);
                    }}
                    className="mt-1.5 border-white/[0.08] bg-white/[0.03] text-tg-snow"
                    min={1}
                  />
                </div>
                {containerType === "lcl" && (
                  <div>
                    <Label className="text-xs text-tg-mist">Hacim (CBM)</Label>
                    <Input
                      type="number"
                      value={volumeCbm}
                      onChange={(e) => {
                        setVolumeCbm(Number(e.target.value));
                        setCalculated(false);
                      }}
                      className="mt-1.5 border-white/[0.08] bg-white/[0.03] text-tg-snow"
                      min={0.1}
                      step={0.5}
                    />
                  </div>
                )}
              </div>
            )}

            {/* ═══ Incoterm ═══ */}
            <div>
              <Label className="text-xs text-tg-mist">Incoterm</Label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {["EXW", "FCA", "FOB", "CIF", "DAP", "DDP"].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setIncoterm(code);
                      setCalculated(false);
                    }}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      incoterm === code
                        ? "border-tg-violet/40 bg-tg-violet/10 text-tg-violet"
                        : "border-white/[0.06] bg-white/[0.02] text-tg-mist/70 hover:border-white/[0.12]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[10px] text-tg-mist/50">
                {INCOTERMS.find((i) => i.code === incoterm)?.nameTr}
              </p>
            </div>

            {/* ═══ Hesapla Butonu ═══ */}
            <Button
              onClick={handleCalculate}
              className="w-full bg-tg-emerald text-white hover:bg-tg-emerald/90"
            >
              <Calculator className="mr-2 size-4" />
              Maliyeti Hesapla
            </Button>

            {/* ═══ Sonuçlar ═══ */}
            {result && (
              <div className="space-y-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                {/* Toplam */}
                <div className="text-center">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-tg-mist/60">
                    Toplam Landed Cost
                  </div>
                  <div className="mt-1 font-serif text-3xl font-bold text-tg-snow">
                    {formatUSD(result.totalLandedCost)}
                  </div>
                  <div className="mt-1 text-xs text-tg-mist/60">
                    Ürün: {formatUSD(result.productValue)} + Masraflar: {formatUSD(result.totalLandedCost - result.productValue)}
                  </div>
                </div>

                {/* Maliyet Dağılımı */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-semibold uppercase tracking-wider text-tg-mist/50">
                    Maliyet Dağılımı
                  </h4>

                  {/* Ürün */}
                  <CostRow
                    icon={<Package className="size-3.5 text-tg-sky" />}
                    label="Ürün Bedeli"
                    value={formatUSD(result.productValue)}
                    percentage={Math.round((result.productValue / result.totalLandedCost) * 100)}
                    color="bg-tg-sky"
                  />

                  {/* Çıkış */}
                  <CostRow
                    icon={<FileText className="size-3.5 text-tg-violet" />}
                    label="Çıkış Masrafları (TR)"
                    value={formatUSD(result.originCosts.total)}
                    percentage={Math.round((result.originCosts.total / result.totalLandedCost) * 100)}
                    color="bg-tg-violet"
                    detail={`Gümrükçü: ${formatUSD(result.originCosts.customsBrokerage)} · Liman: ${formatUSD(result.originCosts.portLoading)} · Belge: ${formatUSD(result.originCosts.documentationFee)} · THC: ${formatUSD(result.originCosts.thc)}`}
                  />

                  {/* Navlun */}
                  <CostRow
                    icon={MODE_ICONS[result.freight.mode] ?? <Truck className="size-3.5 text-tg-amber" />}
                    label={`Navlun (${result.freight.mode})`}
                    value={formatUSD(result.freight.cost)}
                    percentage={Math.round((result.freight.cost / result.totalLandedCost) * 100)}
                    color="bg-tg-amber"
                  />

                  {/* Sigorta */}
                  <CostRow
                    icon={<Shield className="size-3.5 text-tg-emerald" />}
                    label={`Sigorta (%${result.insurance.rate})`}
                    value={formatUSD(result.insurance.cost)}
                    percentage={Math.max(1, Math.round((result.insurance.cost / result.totalLandedCost) * 100))}
                    color="bg-tg-emerald"
                  />

                  {/* Varış */}
                  <CostRow
                    icon={<ArrowRight className="size-3.5 text-tg-rose" />}
                    label="Varış Masrafları"
                    value={formatUSD(result.destinationCosts.total)}
                    percentage={Math.round((result.destinationCosts.total / result.totalLandedCost) * 100)}
                    color="bg-tg-rose"
                    detail={`Gümrükleme: ${formatUSD(result.destinationCosts.customsClearance)} · Liman: ${formatUSD(result.destinationCosts.portHandling)} · Vergi (%${result.destinationCosts.dutyRate}): ${formatUSD(result.destinationCosts.dutyCost)}`}
                  />
                </div>

                {/* Incoterm Dağılımı */}
                {result.incotermCost && (
                  <div className="rounded-lg border border-tg-violet/20 bg-tg-violet/[0.04] p-3">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-tg-violet/30 bg-tg-violet/10 text-[9px] font-bold text-tg-violet">
                        {result.incotermCost.code}
                      </Badge>
                      <span className="text-xs text-tg-cloud">{result.incotermCost.nameTr}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className="rounded-md bg-white/[0.03] p-2 text-center">
                        <div className="text-[10px] text-tg-mist/60">Satıcı Öder</div>
                        <div className="text-sm font-semibold text-tg-snow">
                          {formatUSD(result.incotermCost.sellerTotal)}
                        </div>
                      </div>
                      <div className="rounded-md bg-white/[0.03] p-2 text-center">
                        <div className="text-[10px] text-tg-mist/60">Alıcı Öder</div>
                        <div className="text-sm font-semibold text-tg-snow">
                          {formatUSD(result.incotermCost.buyerTotal)}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Kar Marjı Önerisi */}
                <div className="rounded-lg border border-tg-emerald/20 bg-tg-emerald/[0.04] p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-tg-emerald/80">
                    Fiyat Önerisi
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div>
                      <div className="text-[10px] text-tg-mist/60">FOB Fiyat (min %{result.profitMarginSuggestion.minPercent})</div>
                      <div className="text-sm font-semibold text-tg-snow">
                        {formatUSD(result.profitMarginSuggestion.suggestedFobPrice)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-tg-mist/60">CIF Fiyat (min %{result.profitMarginSuggestion.minPercent})</div>
                      <div className="text-sm font-semibold text-tg-snow">
                        {formatUSD(result.profitMarginSuggestion.suggestedCifPrice)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Disclaimer */}
                <p className="text-[10px] leading-relaxed text-tg-mist/40">
                  * Tahmini maliyetlerdir. Gerçek maliyetler navlun piyasası, kur, tarife ve lojistik sağlayıcınıza göre değişebilir.
                </p>
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ---------------------------------------------------------------------------
// Cost Row
// ---------------------------------------------------------------------------

function CostRow({
  icon,
  label,
  value,
  percentage,
  color,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  percentage: number;
  color: string;
  detail?: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-xs text-tg-cloud">{label}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-tg-snow">{value}</span>
          <span className="text-[10px] text-tg-mist/50">%{percentage}</span>
        </div>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {detail && (
        <p className="text-[10px] text-tg-mist/40">{detail}</p>
      )}
    </div>
  );
}

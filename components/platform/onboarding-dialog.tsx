"use client";

import { useState } from "react";
import {
  Building2,
  Package,
  Globe,
  ArrowRight,
  ArrowLeft,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import {
  SECTOR_LABELS,
  COMPANY_SIZE_LABELS,
  EXPORT_EXPERIENCE_LABELS,
  REVENUE_BRACKETS,
  REGION_OPTIONS,
  SECTOR_HS_MAPPING,
  HS_CODE_LABELS,
  getPrimaryHsCode,
} from "@/lib/sectors";

const STEP_META = [
  {
    icon: Building2,
    iconColor: "text-tg-sky",
    iconBg: "bg-tg-sky/10",
    title: "Firma Bilgileri",
    subtitle: "İhracat analizlerinizi kişiselleştirelim",
  },
  {
    icon: Package,
    iconColor: "text-tg-amber",
    iconBg: "bg-tg-amber/10",
    title: "Ürün & İhracat",
    subtitle: "Sektörel pazar verilerinizi hazırlayalım",
  },
  {
    icon: Globe,
    iconColor: "text-tg-emerald",
    iconBg: "bg-tg-emerald/10",
    title: "Hedef Pazarlar",
    subtitle: "Size en uygun ülkeleri belirleyelim",
  },
];

export function OnboardingDialog() {
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [open, setOpen] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [company, setCompany] = useState(user?.company ?? "");
  const [sector, setSector] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [primaryProducts, setPrimaryProducts] = useState("");
  const [hsCode, setHsCode] = useState("");
  const [exportExperience, setExportExperience] = useState("");
  const [annualRevenue, setAnnualRevenue] = useState("");
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);

  if (!user || user.onboardingDone || !open) return null;

  const totalSteps = STEP_META.length;
  const currentMeta = STEP_META[step];
  const isLast = step === totalSteps - 1;

  const toggleRegion = (value: string) => {
    setSelectedRegions((prev) =>
      prev.includes(value)
        ? prev.filter((r) => r !== value)
        : [...prev, value]
    );
  };

  // HS codes filtered by selected sector
  const availableHsCodes = sector
    ? (SECTOR_HS_MAPPING[sector] ?? []).map((code) => ({
        code,
        label: HS_CODE_LABELS[code] ?? code,
      }))
    : [];

  // Auto-set primary HS when sector changes
  const handleSectorChange = (val: string) => {
    setSector(val);
    const primary = getPrimaryHsCode(val);
    if (primary) setHsCode(primary);
  };

  const canProceed = () => {
    if (step === 0) return !!sector;
    if (step === 1) return !!exportExperience;
    return true;
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company: company || null,
          sector: sector || null,
          companySize: companySize || null,
          primaryProducts: primaryProducts || null,
          hsCode: hsCode || null,
          exportExperience: exportExperience || null,
          annualRevenue: annualRevenue || null,
          targetRegions: selectedRegions.length > 0
            ? selectedRegions.join(",")
            : null,
          profileCompleted: true,
        }),
      });
      await fetch("/api/user/onboarding", { method: "POST" });
      await refreshProfile();
    } catch {
      // ignore
    } finally {
      setSaving(false);
      setOpen(false);
    }
  };

  const handleNext = () => {
    if (isLast) {
      saveProfile();
    } else {
      setStep((s) => s + 1);
    }
  };

  const handleSkip = async () => {
    setOpen(false);
    try {
      await fetch("/api/user/onboarding", { method: "POST" });
      await refreshProfile();
    } catch {
      // ignore
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) handleSkip();
      }}
    >
      <DialogContent className="border-white/[0.08] bg-tg-slate sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-tg-snow">
            TradeGate Intelligence&apos;a Hoş Geldiniz
          </DialogTitle>
        </DialogHeader>

        {/* Step indicator */}
        <div className="flex gap-1.5">
          {STEP_META.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-tg-emerald" : "bg-white/[0.06]"
              }`}
            />
          ))}
        </div>

        {/* Step header */}
        <div className="flex items-center gap-3 pt-2">
          <div
            className={`flex size-10 items-center justify-center rounded-xl ${currentMeta.iconBg}`}
          >
            <currentMeta.icon
              className={`size-5 ${currentMeta.iconColor}`}
            />
          </div>
          <div>
            <h3 className="font-serif text-base font-medium text-tg-snow">
              {currentMeta.title}
            </h3>
            <p className="text-xs text-tg-mist">{currentMeta.subtitle}</p>
          </div>
        </div>

        {/* Step content */}
        <div className="space-y-4 py-2">
          {step === 0 && (
            <>
              <div className="space-y-2">
                <Label className="text-tg-cloud">Firma Adı</Label>
                <Input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Örn: Anadolu Tekstil A.Ş."
                  className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-tg-cloud">
                  Sektör <span className="text-tg-rose">*</span>
                </Label>
                <Select value={sector} onValueChange={handleSectorChange}>
                  <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                    <SelectValue placeholder="Sektörünüzü seçin" />
                  </SelectTrigger>
                  <SelectContent className="border-white/[0.08] bg-tg-slate">
                    {Object.entries(SECTOR_LABELS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-tg-cloud">Firma Büyüklüğü</Label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(COMPANY_SIZE_LABELS).map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => setCompanySize(key)}
                      className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                        companySize === key
                          ? "border-tg-emerald/40 bg-tg-emerald/10 text-tg-cloud"
                          : "border-white/[0.06] bg-white/[0.02] text-tg-mist hover:border-white/[0.12]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="space-y-2">
                <Label className="text-tg-cloud">Ana Ürünler</Label>
                <Input
                  value={primaryProducts}
                  onChange={(e) => setPrimaryProducts(e.target.value)}
                  placeholder="Örn: Kadın dış giyim, erkek takım elbise"
                  className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
                />
                <p className="text-[11px] text-tg-mist/50">
                  İhraç ettiğiniz veya etmeyi planladığınız ürünleri yazın
                </p>
              </div>

              {availableHsCodes.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-tg-cloud">HS Kodu (Ürün Grubu)</Label>
                  <Select value={hsCode} onValueChange={setHsCode}>
                    <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                      <SelectValue placeholder="Ürün grubunuzu seçin" />
                    </SelectTrigger>
                    <SelectContent className="border-white/[0.08] bg-tg-slate max-h-60">
                      {availableHsCodes.map(({ code, label }) => (
                        <SelectItem key={code} value={code}>
                          {code} — {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] text-tg-mist/50">
                    Seçtiğiniz HS koduna göre pazar verileri kişiselleştirilir
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-tg-cloud">
                  İhracat Deneyimi <span className="text-tg-rose">*</span>
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(EXPORT_EXPERIENCE_LABELS).map(
                    ([key, label]) => (
                      <button
                        key={key}
                        onClick={() => setExportExperience(key)}
                        className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                          exportExperience === key
                            ? "border-tg-amber/40 bg-tg-amber/10 text-tg-cloud"
                            : "border-white/[0.06] bg-white/[0.02] text-tg-mist hover:border-white/[0.12]"
                        }`}
                      >
                        {label}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-tg-cloud">Yıllık Ciro</Label>
                <Select value={annualRevenue} onValueChange={setAnnualRevenue}>
                  <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                    <SelectValue placeholder="Ciro aralığınızı seçin" />
                  </SelectTrigger>
                  <SelectContent className="border-white/[0.08] bg-tg-slate">
                    {REVENUE_BRACKETS.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="space-y-2">
                <Label className="text-tg-cloud">Hedef Bölgeler</Label>
                <p className="text-xs text-tg-mist">
                  İhracat yapmayı planladığınız bölgeleri seçin
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {REGION_OPTIONS.map(({ value, label }) => (
                    <button
                      key={value}
                      onClick={() => toggleRegion(value)}
                      className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs transition-colors ${
                        selectedRegions.includes(value)
                          ? "border-tg-emerald/40 bg-tg-emerald/10 text-tg-cloud"
                          : "border-white/[0.06] bg-white/[0.02] text-tg-mist hover:border-white/[0.12]"
                      }`}
                    >
                      {selectedRegions.includes(value) && (
                        <Check className="size-3.5 text-tg-emerald" />
                      )}
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {sector && (
                <div className="rounded-lg border border-tg-sky/20 bg-tg-sky/[0.05] p-3">
                  <p className="text-xs font-medium text-tg-sky">
                    Sektör: {SECTOR_LABELS[sector]}
                  </p>
                  <p className="mt-1 text-[11px] text-tg-mist">
                    Profiliniz kaydedildiğinde pazar analizleri sektörünüze göre
                    kişiselleştirilecek.
                    {hsCode && ` HS ${hsCode} — ${HS_CODE_LABELS[hsCode] ?? hsCode}`}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            {step > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStep((s) => s - 1)}
                className="text-tg-mist"
              >
                <ArrowLeft className="mr-1 size-3.5" />
                Geri
              </Button>
            )}
            <button
              onClick={handleSkip}
              className="text-xs text-tg-mist/50 transition-colors hover:text-tg-mist"
            >
              Sonra tamamla
            </button>
          </div>
          <Button
            size="sm"
            onClick={handleNext}
            disabled={!canProceed() || saving}
          >
            {saving ? (
              <Loader2 className="mr-1.5 size-3.5 animate-spin" />
            ) : isLast ? (
              <Check className="mr-1.5 size-3.5" />
            ) : null}
            {saving ? "Kaydediliyor..." : isLast ? "Tamamla" : "İleri"}
            {!isLast && !saving && <ArrowRight className="ml-1.5 size-3.5" />}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

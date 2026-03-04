"use client";

import { useState } from "react";
import {
  Truck,
  Shield,
  TrendingUp,
  Calendar,
  Check,
  Download,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface ActionCardDialogProps {
  country: {
    name: string;
    flag: string;
    code: string;
    riskLevel: string;
    riskScore: number;
    currency: string;
    gdp: string;
    inflation: string | null;
    businessDays: number;
    holidays: number;
  };
}

interface ActionItem {
  id: string;
  icon: typeof Truck;
  iconColor: string;
  iconBg: string;
  title: string;
  description: string;
  priority: "Yüksek" | "Orta" | "Düşük";
  priorityColor: string;
  checked: boolean;
}

export function ActionCardDialog({ country }: ActionCardDialogProps) {
  const [open, setOpen] = useState(false);

  // Ülke verilerine göre dinamik aksiyonlar oluştur
  const generateActions = (): ActionItem[] => {
    const actions: ActionItem[] = [];

    // Risk aksiyonu
    if (country.riskScore > 5) {
      actions.push({
        id: "risk",
        icon: Shield,
        iconColor: "text-tg-rose",
        iconBg: "bg-tg-rose/10",
        title: "Risk Değerlendirmesi Yap",
        description: `${country.name} risk skoru ${country.riskScore.toFixed(1)}/10 (${country.riskLevel}). Ticaret sigortası ve ödeme koşullarını gözden geçirin.`,
        priority: "Yüksek",
        priorityColor: "bg-tg-rose/15 text-tg-rose",
        checked: false,
      });
    }

    // Döviz aksiyonu
    actions.push({
      id: "currency",
      icon: TrendingUp,
      iconColor: "text-tg-amber",
      iconBg: "bg-tg-amber/10",
      title: `${country.currency}/TRY Hedge Planı`,
      description: `Döviz kuru dalgalanmalarına karşı forward kontrat veya opsiyon değerlendirin. Mevcut kur seviyesini kilitlemeyi düşünün.`,
      priority: "Orta",
      priorityColor: "bg-tg-amber/15 text-tg-amber",
      checked: false,
    });

    // Tatil/sevkiyat aksiyonu
    if (country.holidays > 0) {
      actions.push({
        id: "logistics",
        icon: Calendar,
        iconColor: "text-tg-violet",
        iconBg: "bg-tg-violet/10",
        title: "Sevkiyat Takvimi Ayarla",
        description: `Önümüzdeki 30 günde ${country.holidays} resmi tatil var. Sevkiyatlarınızı tatillerden önceye planlayın. İş günü: ${country.businessDays} gün.`,
        priority: "Yüksek",
        priorityColor: "bg-tg-rose/15 text-tg-rose",
        checked: false,
      });
    }

    // Lojistik aksiyon
    actions.push({
      id: "shipping",
      icon: Truck,
      iconColor: "text-tg-sky",
      iconBg: "bg-tg-sky/10",
      title: "Lojistik Rota Optimizasyonu",
      description: `${country.name}'e sevkiyat rotalarını ve nakliye partnerlerini değerlendirin. Teslim süresini kısaltmak için alternatif rotaları inceleyin.`,
      priority: "Düşük",
      priorityColor: "bg-tg-sky/15 text-tg-sky",
      checked: false,
    });

    return actions;
  };

  const [actions, setActions] = useState<ActionItem[]>([]);

  const handleOpen = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setActions(generateActions());
    }
  };

  const toggleAction = (id: string) => {
    setActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, checked: !a.checked } : a))
    );
  };

  const completedCount = actions.filter((a) => a.checked).length;

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <FileText className="mr-1.5 size-4" />
          Aksiyon Kartı
        </Button>
      </DialogTrigger>
      <DialogContent className="border-white/[0.08] bg-tg-slate sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 font-serif text-lg text-tg-snow">
            <span className="text-2xl">{country.flag}</span>
            {country.name} — Aksiyon Kartı
          </DialogTitle>
        </DialogHeader>

        {/* Progress */}
        <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-tg-mist">İlerleme</span>
            <span className="font-medium text-tg-cloud">
              {completedCount}/{actions.length}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.04]">
            <div
              className="h-full rounded-full bg-tg-emerald transition-all"
              style={{
                width: `${actions.length > 0 ? (completedCount / actions.length) * 100 : 0}%`,
              }}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="max-h-[350px] space-y-2 overflow-y-auto">
          {actions.map((action) => (
            <button
              key={action.id}
              onClick={() => toggleAction(action.id)}
              className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left transition-all ${
                action.checked
                  ? "border-tg-emerald/20 bg-tg-emerald/[0.04]"
                  : "border-white/[0.04] bg-white/[0.015] hover:border-white/[0.08]"
              }`}
            >
              <div
                className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                  action.checked
                    ? "border-tg-emerald bg-tg-emerald"
                    : "border-white/[0.15] bg-transparent"
                }`}
              >
                {action.checked && <Check className="size-3 text-white" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-medium ${
                      action.checked
                        ? "text-tg-mist line-through"
                        : "text-tg-cloud"
                    }`}
                  >
                    {action.title}
                  </span>
                  <Badge
                    variant="outline"
                    className={`border-0 text-[9px] font-semibold ${action.priorityColor}`}
                  >
                    {action.priority}
                  </Badge>
                </div>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    action.checked ? "text-tg-mist/40" : "text-tg-mist/60"
                  }`}
                >
                  {action.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.06] pt-3">
          <span className="text-[11px] text-tg-mist/40">
            Veriler: World Bank, Frankfurter, Nager.Date
          </span>
          <Button
            variant="outline"
            size="sm"
            className="border-white/10 text-tg-cloud"
            onClick={() => {
              // Basit text export
              const text = actions
                .map(
                  (a) =>
                    `${a.checked ? "✅" : "⬜"} [${a.priority}] ${a.title}\n   ${a.description}`
                )
                .join("\n\n");

              const blob = new Blob(
                [`${country.flag} ${country.name} — Aksiyon Kartı\n${"=".repeat(40)}\n\n${text}`],
                { type: "text/plain" }
              );
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `aksiyon-karti-${country.code.toLowerCase()}.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download className="mr-1.5 size-3.5" />
            İndir
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

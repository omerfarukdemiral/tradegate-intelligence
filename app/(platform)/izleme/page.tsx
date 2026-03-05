"use client";

import { useState, useEffect, useCallback } from "react";
import {
  TrendingUp,
  Globe,
  Calendar,
  Shield,
  Check,
  AlertTriangle,
  Plus,
  Trash2,
  X,
  Loader2,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

interface Alert {
  id: string;
  type: "currency" | "holiday" | "risk" | "opportunity";
  title: string;
  description: string;
  severity: "warning" | "info" | "critical" | "positive";
  resolved: boolean;
  resolvedAt?: string | null;
  createdAt: string;
}

interface WatchRule {
  id: string;
  label: string;
  type: "currency" | "risk" | "holiday" | "trade";
  threshold: string;
  countries: string;
  active: boolean;
}

interface WatchedCountry {
  countryCode: string;
  countryName: string;
  currencyCode: string;
}

const ALERT_META = {
  currency: {
    icon: TrendingUp,
    iconColor: "text-tg-amber",
    iconBg: "bg-tg-amber/10",
    badgeColor: "bg-tg-amber/15 text-tg-amber",
    badgeLabel: "Döviz",
  },
  holiday: {
    icon: Calendar,
    iconColor: "text-tg-violet",
    iconBg: "bg-tg-violet/10",
    badgeColor: "bg-tg-violet/15 text-tg-violet",
    badgeLabel: "Tatil",
  },
  risk: {
    icon: Shield,
    iconColor: "text-tg-rose",
    iconBg: "bg-tg-rose/10",
    badgeColor: "bg-tg-rose/15 text-tg-rose",
    badgeLabel: "Risk",
  },
  opportunity: {
    icon: Globe,
    iconColor: "text-tg-emerald",
    iconBg: "bg-tg-emerald/10",
    badgeColor: "bg-tg-emerald/15 text-tg-emerald",
    badgeLabel: "Fırsat",
  },
};

export default function AlertsPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [rules, setRules] = useState<WatchRule[]>([]);
  const [watchedCountries, setWatchedCountries] = useState<WatchedCountry[]>([]);
  const [loading, setLoading] = useState(!!user);
  const [ruleDialogOpen, setRuleDialogOpen] = useState(false);

  // Rule form state
  const [newRuleType, setNewRuleType] = useState("currency");
  const [newRuleThreshold, setNewRuleThreshold] = useState("");
  const [currencyMode, setCurrencyMode] = useState<"relative" | "above" | "below">("relative");
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return;

    async function load() {
      try {
        const [alertsRes, rulesRes, countriesRes] = await Promise.all([
          fetch("/api/user/alerts"),
          fetch("/api/user/watch-rules"),
          fetch("/api/user/watched-countries"),
        ]);
        if (alertsRes.ok) {
          const data = await alertsRes.json();
          setAlerts(data.alerts ?? []);
        }
        if (rulesRes.ok) {
          const data = await rulesRes.json();
          setRules(data.rules ?? []);
        }
        if (countriesRes.ok) {
          const data = await countriesRes.json();
          setWatchedCountries(data.countries ?? []);
        }
      } catch { /* ignore */ }
      setLoading(false);
    }

    load();
  }, [user]);

  const activeAlerts = alerts.filter((a) => !a.resolved);
  const resolvedAlerts = alerts.filter((a) => a.resolved);

  const resolveAlert = useCallback(async (id: string) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, resolved: true, resolvedAt: new Date().toISOString() } : a
      )
    );
    await fetch(`/api/user/alerts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resolved: true }),
    });
    toast.success("Uyarı çözümlendi olarak işaretlendi");
  }, []);

  const deleteAlert = useCallback(async (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    await fetch(`/api/user/alerts/${id}`, { method: "DELETE" });
    toast.success("Uyarı silindi");
  }, []);

  const toggleRule = useCallback(async (id: string) => {
    let newActive = false;
    setRules((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          newActive = !r.active;
          return { ...r, active: newActive };
        }
        return r;
      })
    );
    await fetch(`/api/user/watch-rules/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: newActive }),
    });
  }, []);

  const deleteRule = useCallback(async (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    await fetch(`/api/user/watch-rules/${id}`, { method: "DELETE" });
    toast.success("Kural silindi");
  }, []);

  const toggleCountry = (code: string) => {
    setSelectedCountries((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const addRule = async () => {
    if (!newRuleThreshold && newRuleType !== "trade") return;

    // Build threshold string
    let thresholdValue = newRuleThreshold;
    if (newRuleType === "currency") {
      if (currencyMode === "above") thresholdValue = `>${newRuleThreshold}`;
      else if (currencyMode === "below") thresholdValue = `<${newRuleThreshold}`;
    }

    // Build label
    const labelMap: Record<string, string> = {
      currency:
        currencyMode === "relative"
          ? `Döviz değişimi > %${newRuleThreshold}`
          : currencyMode === "above"
            ? `Kur > ${newRuleThreshold}`
            : `Kur < ${newRuleThreshold}`,
      risk: `Risk skoru > ${newRuleThreshold}`,
      holiday: `Tatil uyarıları (${newRuleThreshold} gün önce)`,
      trade: "Ticaret değişikliği takibi",
    };

    // Build countries string
    const countriesStr =
      selectedCountries.length === 0 || selectedCountries.length === watchedCountries.length
        ? watchedCountries.map((wc) => wc.countryCode).join(",")
        : selectedCountries.join(",");

    try {
      const res = await fetch("/api/user/watch-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: labelMap[newRuleType] ?? "Yeni kural",
          type: newRuleType,
          threshold: thresholdValue,
          countries: countriesStr,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setRules((prev) => [data.rule, ...prev]);
        toast.success("Yeni izleme kuralı eklendi");
      } else {
        const data = await res.json().catch(() => null);
        toast.error("Kural eklenemedi");
      }
    } catch {
      toast.error("Kural eklenirken bir hata oluştu");
    }

    setRuleDialogOpen(false);
    setNewRuleThreshold("");
    setSelectedCountries([]);
    setCurrencyMode("relative");
  };

  // Format country list for display
  const formatCountries = (countriesStr: string) => {
    if (countriesStr === "Tüm ülkeler") return "Tüm izlenen ülkeler";
    const codes = countriesStr.split(",").map((c) => c.trim());
    const names = codes.map((code) => {
      const wc = watchedCountries.find((w) => w.countryCode === code);
      return wc?.countryName || code;
    });
    if (names.length <= 3) return names.join(", ");
    return `${names.slice(0, 2).join(", ")} +${names.length - 2}`;
  };

  if (loading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-tg-emerald" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-medium text-tg-snow">
            Uyarılar & İzleme
          </h1>
          <p className="mt-1 text-sm text-tg-mist">
            İhracat portföyünüzdeki değişiklikleri anlık takip edin
          </p>
        </div>
        <Dialog open={ruleDialogOpen} onOpenChange={(open) => {
          setRuleDialogOpen(open);
          if (!open) {
            setNewRuleThreshold("");
            setSelectedCountries([]);
            setCurrencyMode("relative");
            setNewRuleType("currency");
          }
        }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="mr-1.5 size-4" />
              Kural Ekle
            </Button>
          </DialogTrigger>
          <DialogContent className="border-white/[0.08] bg-tg-slate sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg text-tg-snow">
                Yeni İzleme Kuralı
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {/* Rule Type */}
              <div className="space-y-2">
                <Label className="text-tg-cloud">Kural Tipi</Label>
                <Select value={newRuleType} onValueChange={(v) => {
                  setNewRuleType(v);
                  setNewRuleThreshold("");
                  setCurrencyMode("relative");
                }}>
                  <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/[0.08] bg-tg-slate">
                    <SelectItem value="currency">
                      <span className="flex items-center gap-2">
                        <TrendingUp className="size-3.5 text-tg-amber" />
                        Döviz Kuru
                      </span>
                    </SelectItem>
                    <SelectItem value="risk">
                      <span className="flex items-center gap-2">
                        <Shield className="size-3.5 text-tg-rose" />
                        Risk Skoru
                      </span>
                    </SelectItem>
                    <SelectItem value="holiday">
                      <span className="flex items-center gap-2">
                        <Calendar className="size-3.5 text-tg-violet" />
                        Tatil Uyarısı
                      </span>
                    </SelectItem>
                    <SelectItem value="trade">
                      <span className="flex items-center gap-2">
                        <ArrowUpDown className="size-3.5 text-tg-emerald" />
                        Ticaret Değişikliği
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Currency-specific: mode selector */}
              {newRuleType === "currency" && (
                <div className="space-y-2">
                  <Label className="text-tg-cloud">Uyarı Modu</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { mode: "relative" as const, label: "% Değişim", desc: "7 günlük" },
                      { mode: "above" as const, label: "Üst Eşik", desc: "Kur > X" },
                      { mode: "below" as const, label: "Alt Eşik", desc: "Kur < X" },
                    ]).map(({ mode, label, desc }) => (
                      <button
                        key={mode}
                        onClick={() => setCurrencyMode(mode)}
                        className={`rounded-lg border p-2.5 text-center transition-colors ${
                          currencyMode === mode
                            ? "border-tg-amber/40 bg-tg-amber/10 text-tg-amber"
                            : "border-white/[0.06] bg-white/[0.02] text-tg-mist hover:border-white/[0.12]"
                        }`}
                      >
                        <div className="text-xs font-medium">{label}</div>
                        <div className="mt-0.5 text-[10px] opacity-60">{desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Threshold input */}
              {newRuleType !== "trade" && (
                <div className="space-y-2">
                  <Label className="text-tg-cloud">
                    {newRuleType === "currency"
                      ? currencyMode === "relative"
                        ? "Eşik (% değişim)"
                        : currencyMode === "above"
                          ? "Uyar: Kur bu değerin üzerindeyse"
                          : "Uyar: Kur bu değerin altındaysa"
                      : newRuleType === "risk"
                        ? "Risk skoru eşiği (0-10)"
                        : "Kaç gün öncesinden uyar"}
                  </Label>
                  <Input
                    value={newRuleThreshold}
                    onChange={(e) => setNewRuleThreshold(e.target.value)}
                    type="number"
                    step="any"
                    placeholder={
                      newRuleType === "currency"
                        ? currencyMode === "relative" ? "örn. 2" : "örn. 38.50"
                        : newRuleType === "risk" ? "örn. 6" : "örn. 7"
                    }
                    className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
                  />
                  {newRuleType === "currency" && currencyMode === "relative" && (
                    <p className="text-[10px] text-tg-mist/50">
                      Son 7 günde bu yüzdenin üzerinde değişim olursa uyarı alırsınız
                    </p>
                  )}
                  {newRuleType === "currency" && currencyMode !== "relative" && (
                    <p className="text-[10px] text-tg-mist/50">
                      {currencyMode === "above" ? "Kur (XXX/TRY)" : "Kur (XXX/TRY)"} bu değeri {currencyMode === "above" ? "aştığında" : "düştüğünde"} uyarı alırsınız
                    </p>
                  )}
                </div>
              )}

              {/* Country Selection */}
              <div className="space-y-2">
                <Label className="text-tg-cloud">Ülkeler</Label>
                {watchedCountries.length === 0 ? (
                  <p className="text-xs text-tg-mist/50">
                    Henüz izlenen ülke yok. Dashboard&apos;dan ülke ekleyin.
                  </p>
                ) : (
                  <div className="max-h-[120px] space-y-1 overflow-y-auto rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
                    <button
                      onClick={() =>
                        setSelectedCountries(
                          selectedCountries.length === watchedCountries.length
                            ? []
                            : watchedCountries.map((wc) => wc.countryCode)
                        )
                      }
                      className={`w-full rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                        selectedCountries.length === 0 || selectedCountries.length === watchedCountries.length
                          ? "bg-tg-emerald/10 text-tg-emerald"
                          : "text-tg-mist hover:bg-white/[0.04]"
                      }`}
                    >
                      Tüm izlenen ülkeler ({watchedCountries.length})
                    </button>
                    {watchedCountries.map((wc) => (
                      <button
                        key={wc.countryCode}
                        onClick={() => toggleCountry(wc.countryCode)}
                        className={`w-full rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                          selectedCountries.includes(wc.countryCode)
                            ? "bg-tg-sky/10 text-tg-sky"
                            : "text-tg-mist hover:bg-white/[0.04]"
                        }`}
                      >
                        {wc.countryName}
                        <span className="ml-1 text-[10px] opacity-50">
                          {wc.currencyCode}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Button onClick={addRule} className="w-full" disabled={
                (!newRuleThreshold && newRuleType !== "trade") || watchedCountries.length === 0
              }>
                Kural Ekle
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Aktif Uyarı", value: activeAlerts.length.toString(), color: "text-tg-amber" },
          { label: "Toplam", value: alerts.length.toString(), color: "text-tg-sky" },
          { label: "Çözümlenen", value: resolvedAlerts.length.toString(), color: "text-tg-emerald" },
          { label: "İzleme Kuralı", value: rules.filter((r) => r.active).length.toString(), color: "text-tg-violet" },
        ].map((stat) => (
          <Card key={stat.label} className="border-white/[0.06] bg-tg-slate/50">
            <CardContent className="p-4">
              <div className={`font-serif text-2xl font-semibold ${stat.color}`}>{stat.value}</div>
              <div className="mt-0.5 text-[11px] text-tg-mist">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Card className="border-white/[0.06] bg-tg-slate/50">
            <CardHeader className="flex-row items-center justify-between pb-4">
              <CardTitle className="flex items-center gap-2 text-base font-semibold text-tg-cloud">
                <AlertTriangle className="size-4 text-tg-amber" />
                Aktif Uyarılar
              </CardTitle>
              <Badge variant="outline" className="border-0 bg-tg-amber/15 text-[10px] font-semibold text-tg-amber">
                {activeAlerts.length} yeni
              </Badge>
            </CardHeader>
            <CardContent className="space-y-2 pt-0">
              {activeAlerts.length === 0 ? (
                <div className="py-8 text-center">
                  <Check className="mx-auto size-8 text-tg-emerald/40" />
                  <p className="mt-2 text-sm text-tg-mist">Aktif uyarı bulunmuyor</p>
                </div>
              ) : (
                activeAlerts.map((alert) => {
                  const meta = ALERT_META[alert.type];
                  const Icon = meta.icon;
                  return (
                    <div key={alert.id} className="group rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3">
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${meta.iconBg}`}>
                          <Icon className={`size-4 ${meta.iconColor}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-tg-cloud">{alert.title}</span>
                            <Badge variant="outline" className={`border-0 text-[10px] font-semibold ${meta.badgeColor}`}>
                              {meta.badgeLabel}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs text-tg-mist/60">{alert.description}</p>
                          <div className="mt-2 flex items-center gap-3">
                            <span className="text-[10px] text-tg-mist/40">
                              {new Date(alert.createdAt).toLocaleDateString("tr-TR")}
                            </span>
                            <button onClick={() => resolveAlert(alert.id)} className="text-[10px] text-tg-emerald opacity-0 transition-opacity hover:underline group-hover:opacity-100">
                              Çözümlendi
                            </button>
                            <button onClick={() => deleteAlert(alert.id)} className="text-[10px] text-tg-rose opacity-0 transition-opacity hover:underline group-hover:opacity-100">
                              Kaldır
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {resolvedAlerts.length > 0 && (
            <Card className="mt-4 border-white/[0.06] bg-tg-slate/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base font-semibold text-tg-cloud">
                  <Check className="size-4 text-tg-emerald" />
                  Çözümlenen Uyarılar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                {resolvedAlerts.map((alert) => (
                  <div key={alert.id} className="group flex items-center justify-between rounded-lg border border-white/[0.04] bg-white/[0.015] px-4 py-3 opacity-60">
                    <div className="flex items-center gap-3">
                      <Check className="size-4 text-tg-emerald" />
                      <span className="text-sm text-tg-mist">{alert.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-tg-mist/40">
                        {alert.resolvedAt ? new Date(alert.resolvedAt).toLocaleDateString("tr-TR") : ""}
                      </span>
                      <button onClick={() => deleteAlert(alert.id)} className="opacity-0 transition-opacity group-hover:opacity-100">
                        <X className="size-3.5 text-tg-mist/30 hover:text-tg-rose" />
                      </button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div>
          <Card className="border-white/[0.06] bg-tg-slate/50">
            <CardHeader>
              <CardTitle className="text-base font-semibold text-tg-cloud">İzleme Kuralları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {rules.length === 0 ? (
                <div className="py-6 text-center">
                  <p className="text-sm text-tg-mist">Kural bulunmuyor</p>
                  <p className="mt-1 text-xs text-tg-mist/50">
                    Döviz, risk, tatil veya ticaret kuralları ekleyin
                  </p>
                </div>
              ) : (
                rules.map((rule) => {
                  const typeIcon = {
                    currency: { Icon: TrendingUp, color: "text-tg-amber" },
                    risk: { Icon: Shield, color: "text-tg-rose" },
                    holiday: { Icon: Calendar, color: "text-tg-violet" },
                    trade: { Icon: ArrowUpDown, color: "text-tg-emerald" },
                  }[rule.type] ?? { Icon: Globe, color: "text-tg-mist" };

                  return (
                    <div key={rule.id} className="group rounded-lg border border-white/[0.04] bg-white/[0.015] p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <typeIcon.Icon className={`size-3.5 ${typeIcon.color}`} />
                          <span className="text-sm font-medium text-tg-cloud">{rule.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch checked={rule.active} onCheckedChange={() => toggleRule(rule.id)} />
                          <button onClick={() => deleteRule(rule.id)} className="opacity-0 transition-opacity group-hover:opacity-100">
                            <Trash2 className="size-3.5 text-tg-mist/30 hover:text-tg-rose" />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 text-[11px] text-tg-mist/50">{formatCountries(rule.countries)}</p>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

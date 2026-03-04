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
  const [loading, setLoading] = useState(!!user);
  const [ruleDialogOpen, setRuleDialogOpen] = useState(false);
  const [newRuleType, setNewRuleType] = useState("currency");
  const [newRuleThreshold, setNewRuleThreshold] = useState("");
  const [newRuleCountries, setNewRuleCountries] = useState("");

  useEffect(() => {
    if (!user) return;

    async function load() {
      try {
        const [alertsRes, rulesRes] = await Promise.all([
          fetch("/api/user/alerts"),
          fetch("/api/user/watch-rules"),
        ]);
        if (alertsRes.ok) {
          const data = await alertsRes.json();
          setAlerts(data.alerts ?? []);
        }
        if (rulesRes.ok) {
          const data = await rulesRes.json();
          setRules(data.rules ?? []);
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

  const addRule = async () => {
    if (!newRuleThreshold && newRuleType !== "trade") return;

    const typeLabels: Record<string, string> = {
      currency: `Döviz değişimi > %${newRuleThreshold}`,
      risk: `Risk skoru değişimi > ${newRuleThreshold}`,
      holiday: `Tatil uyarıları (${newRuleThreshold} gün önce)`,
      trade: "Ticaret değişikliği takibi",
    };

    try {
      const res = await fetch("/api/user/watch-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: typeLabels[newRuleType] ?? "Yeni kural",
          type: newRuleType,
          threshold: newRuleThreshold,
          countries: newRuleCountries || "Tüm ülkeler",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setRules((prev) => [data.rule, ...prev]);
        toast.success("Yeni izleme kuralı eklendi");
      } else {
        const data = await res.json().catch(() => null);
        toast.error(data?.code === "PLAN_LIMIT" ? data.error : "Kural eklenemedi");
      }
    } catch {
      toast.error("Kural eklenirken bir hata oluştu");
    }

    setRuleDialogOpen(false);
    setNewRuleThreshold("");
    setNewRuleCountries("");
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
        <Dialog open={ruleDialogOpen} onOpenChange={setRuleDialogOpen}>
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
              <div className="space-y-2">
                <Label className="text-tg-cloud">Kural Tipi</Label>
                <Select value={newRuleType} onValueChange={setNewRuleType}>
                  <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/[0.08] bg-tg-slate">
                    <SelectItem value="currency">Döviz Değişimi</SelectItem>
                    <SelectItem value="risk">Risk Skoru</SelectItem>
                    <SelectItem value="holiday">Tatil Uyarısı</SelectItem>
                    <SelectItem value="trade">Ticaret Değişikliği</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {newRuleType !== "trade" && (
                <div className="space-y-2">
                  <Label className="text-tg-cloud">
                    {newRuleType === "currency"
                      ? "Eşik (% değişim)"
                      : newRuleType === "risk"
                        ? "Eşik (skor değişimi)"
                        : "Kaç gün önce uyar"}
                  </Label>
                  <Input
                    value={newRuleThreshold}
                    onChange={(e) => setNewRuleThreshold(e.target.value)}
                    placeholder={
                      newRuleType === "currency"
                        ? "örn. 2"
                        : newRuleType === "risk"
                          ? "örn. 1.0"
                          : "örn. 7"
                    }
                    className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
                  />
                </div>
              )}
              <div className="space-y-2">
                <Label className="text-tg-cloud">Ülkeler</Label>
                <Input
                  value={newRuleCountries}
                  onChange={(e) => setNewRuleCountries(e.target.value)}
                  placeholder="örn. Almanya, İngiltere (boş = tümü)"
                  className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
                />
              </div>
              <Button onClick={addRule} className="w-full">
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
                </div>
              ) : (
                rules.map((rule) => (
                  <div key={rule.id} className="group rounded-lg border border-white/[0.04] bg-white/[0.015] p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-tg-cloud">{rule.label}</span>
                      <div className="flex items-center gap-2">
                        <Switch checked={rule.active} onCheckedChange={() => toggleRule(rule.id)} />
                        <button onClick={() => deleteRule(rule.id)} className="opacity-0 transition-opacity group-hover:opacity-100">
                          <Trash2 className="size-3.5 text-tg-mist/30 hover:text-tg-rose" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] text-tg-mist/50">{rule.countries}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import {
  User,
  CreditCard,
  Bell,
  Shield,
  Check,
  Loader2,
  Eye,
  EyeOff,
  AlertCircle,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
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
import { useAuth, type UserProfile } from "@/lib/auth-context";
import { toast } from "sonner";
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


export default function SettingsPage() {
  const { user, loading: authLoading, refreshProfile } = useAuth();

  if (authLoading || !user) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-tg-emerald" />
      </div>
    );
  }

  return (
    <SettingsForm
      key={user.id}
      profile={user}
      refreshProfile={refreshProfile}
    />
  );
}

interface NotificationPrefs {
  currencyAlerts: boolean;
  holidayAlerts: boolean;
  riskAlerts: boolean;
  weeklySummary: boolean;
}

function SettingsForm({
  profile,
  refreshProfile,
}: {
  profile: UserProfile;
  refreshProfile: () => Promise<void>;
}) {
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [email] = useState(profile.email);
  const [company, setCompany] = useState(profile.company ?? "");

  // Company profile
  const [sector, setSector] = useState(profile.sector ?? "");
  const [hsCode, setHsCode] = useState(profile.hsCode ?? "");
  const [compSize, setCompSize] = useState(profile.companySize ?? "");
  const [expExperience, setExpExperience] = useState(profile.exportExperience ?? "");
  const [annualRev, setAnnualRev] = useState(profile.annualRevenue ?? "");
  const [primaryProds, setPrimaryProds] = useState(profile.primaryProducts ?? "");
  const [targetRegs, setTargetRegs] = useState<string[]>(
    profile.targetRegions ? profile.targetRegions.split(",") : []
  );
  const [companySaving, setCompanySaving] = useState(false);
  const [companySaved, setCompanySaved] = useState(false);

  const [notifications, setNotifications] = useState<NotificationPrefs>({
    currencyAlerts: true,
    holidayAlerts: true,
    riskAlerts: true,
    weeklySummary: true,
  });
  const [notifLoading, setNotifLoading] = useState(true);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Load notification preferences from DB
  useEffect(() => {
    fetch("/api/user/notifications")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.prefs) {
          setNotifications({
            currencyAlerts: data.prefs.currencyAlerts ?? true,
            holidayAlerts: data.prefs.holidayAlerts ?? true,
            riskAlerts: data.prefs.riskAlerts ?? true,
            weeklySummary: data.prefs.weeklySummary ?? true,
          });
        }
      })
      .catch(() => {})
      .finally(() => setNotifLoading(false));
  }, []);

  const handleSaveProfile = async () => {
    setSaving(true);
    await fetch("/api/user/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName,
        lastName,
        company: company || null,
      }),
    });
    await refreshProfile();
    setSaving(false);
    setSaved(true);
    toast.success("Profil bilgileri kaydedildi");
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSaveCompanyProfile = async () => {
    setCompanySaving(true);
    await fetch("/api/user/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sector: sector || null,
        hsCode: hsCode || null,
        companySize: compSize || null,
        exportExperience: expExperience || null,
        annualRevenue: annualRev || null,
        primaryProducts: primaryProds || null,
        targetRegions: targetRegs.length > 0 ? targetRegs.join(",") : null,
        profileCompleted: !!sector,
      }),
    });
    await refreshProfile();
    setCompanySaving(false);
    setCompanySaved(true);
    toast.success("Firma profili kaydedildi");
    setTimeout(() => setCompanySaved(false), 2000);
  };

  const handleSectorChange = (val: string) => {
    setSector(val);
    const primary = getPrimaryHsCode(val);
    if (primary) setHsCode(primary);
  };

  const toggleTargetRegion = (value: string) => {
    setTargetRegs((prev) =>
      prev.includes(value) ? prev.filter((r) => r !== value) : [...prev, value]
    );
  };

  const availableHsCodes = sector
    ? (SECTOR_HS_MAPPING[sector] ?? []).map((code) => ({
        code,
        label: HS_CODE_LABELS[code] ?? code,
      }))
    : [];

  const toggleNotification = useCallback(
    async (key: keyof NotificationPrefs) => {
      const updated = { ...notifications, [key]: !notifications[key] };
      setNotifications(updated);
      await fetch("/api/user/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
    },
    [notifications]
  );


  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium text-tg-snow">
          Ayarlar
        </h1>
        <p className="mt-1 text-sm text-tg-mist">
          Hesap ve abonelik ayarlarınızı yönetin
        </p>
      </div>

      {/* Profile */}
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
            <User className="size-4" />
            Profil Bilgileri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-tg-cloud">Ad</Label>
              <Input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-tg-cloud">Soyad</Label>
              <Input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-tg-cloud">E-posta</Label>
            <Input
              value={email}
              disabled
              className="border-white/[0.08] bg-white/[0.03] text-tg-mist"
            />
            <p className="text-[11px] text-tg-mist/50">
              E-posta değiştirmek için destek ile iletişime geçin
            </p>
          </div>
          <div className="space-y-2">
            <Label className="text-tg-cloud">Firma</Label>
            <Input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
            />
          </div>
          <Button size="sm" onClick={handleSaveProfile} disabled={saving}>
            {saving ? (
              <Loader2 className="mr-1.5 size-4 animate-spin" />
            ) : saved ? (
              <Check className="mr-1.5 size-4" />
            ) : null}
            {saved ? "Kaydedildi" : "Kaydet"}
          </Button>
        </CardContent>
      </Card>

      {/* Company Profile */}
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
            <Building2 className="size-4" />
            Firma Profili
          </CardTitle>
          <p className="text-xs text-tg-mist">
            Sektörel pazar analizi için firma bilgilerinizi tamamlayın
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-tg-cloud">Sektör</Label>
              <Select value={sector} onValueChange={handleSectorChange}>
                <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                  <SelectValue placeholder="Seçin" />
                </SelectTrigger>
                <SelectContent className="border-white/[0.08] bg-tg-slate">
                  {Object.entries(SECTOR_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {availableHsCodes.length > 0 && (
              <div className="space-y-2">
                <Label className="text-tg-cloud">HS Kodu</Label>
                <Select value={hsCode} onValueChange={setHsCode}>
                  <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                    <SelectValue placeholder="Seçin" />
                  </SelectTrigger>
                  <SelectContent className="border-white/[0.08] bg-tg-slate max-h-60">
                    {availableHsCodes.map(({ code, label }) => (
                      <SelectItem key={code} value={code}>
                        {code} — {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-tg-cloud">Ana Ürünler</Label>
            <Input
              value={primaryProds}
              onChange={(e) => setPrimaryProds(e.target.value)}
              placeholder="Örn: Kadın dış giyim, erkek takım elbise"
              className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-tg-cloud">Firma Büyüklüğü</Label>
              <Select value={compSize} onValueChange={setCompSize}>
                <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                  <SelectValue placeholder="Seçin" />
                </SelectTrigger>
                <SelectContent className="border-white/[0.08] bg-tg-slate">
                  {Object.entries(COMPANY_SIZE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-tg-cloud">İhracat Deneyimi</Label>
              <Select value={expExperience} onValueChange={setExpExperience}>
                <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                  <SelectValue placeholder="Seçin" />
                </SelectTrigger>
                <SelectContent className="border-white/[0.08] bg-tg-slate">
                  {Object.entries(EXPORT_EXPERIENCE_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-tg-cloud">Yıllık Ciro</Label>
            <Select value={annualRev} onValueChange={setAnnualRev}>
              <SelectTrigger className="border-white/[0.08] bg-white/[0.03] text-tg-cloud">
                <SelectValue placeholder="Seçin" />
              </SelectTrigger>
              <SelectContent className="border-white/[0.08] bg-tg-slate">
                {REVENUE_BRACKETS.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-tg-cloud">Hedef Bölgeler</Label>
            <div className="flex flex-wrap gap-2">
              {REGION_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => toggleTargetRegion(value)}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    targetRegs.includes(value)
                      ? "border-tg-emerald/40 bg-tg-emerald/10 text-tg-cloud"
                      : "border-white/[0.06] text-tg-mist hover:border-white/[0.12]"
                  }`}
                >
                  {targetRegs.includes(value) && "✓ "}
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Button size="sm" onClick={handleSaveCompanyProfile} disabled={companySaving}>
            {companySaving ? (
              <Loader2 className="mr-1.5 size-4 animate-spin" />
            ) : companySaved ? (
              <Check className="mr-1.5 size-4" />
            ) : null}
            {companySaved ? "Kaydedildi" : "Firma Profilini Kaydet"}
          </Button>
        </CardContent>
      </Card>

      {/* Subscription */}
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
            <CreditCard className="size-4" />
            Abonelik
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-tg-emerald/20 bg-tg-emerald/[0.05] px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-tg-cloud">
                  Premium
                </span>
                <Badge
                  variant="outline"
                  className="border-0 bg-tg-emerald/15 text-[10px] font-semibold text-tg-emerald"
                >
                  Aktif
                </Badge>
              </div>
              <div className="mt-0.5 text-xs text-tg-mist">
                Tüm özellikler aktif
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
            <Bell className="size-4" />
            Bildirim Tercihleri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {notifLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="size-5 animate-spin text-tg-emerald" />
            </div>
          ) : (
            [
              {
                key: "currencyAlerts" as const,
                label: "Döviz uyarıları",
                desc: "Önemli kur değişimlerinde e-posta al",
              },
              {
                key: "holidayAlerts" as const,
                label: "Tatil bildirimleri",
                desc: "Yaklaşan tatiller hakkında uyarı al",
              },
              {
                key: "riskAlerts" as const,
                label: "Risk değişiklikleri",
                desc: "İzlenen ülkelerde risk skoru değiştiğinde",
              },
              {
                key: "weeklySummary" as const,
                label: "Haftalık özet",
                desc: "Her pazartesi portföy özeti al",
              },
            ].map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between"
              >
                <div>
                  <div className="text-sm font-medium text-tg-cloud">
                    {item.label}
                  </div>
                  <div className="text-xs text-tg-mist/60">{item.desc}</div>
                </div>
                <Switch
                  checked={notifications[item.key]}
                  onCheckedChange={() => toggleNotification(item.key)}
                />
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="border-white/[0.06] bg-tg-slate/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-tg-cloud">
            <Shield className="size-4" />
            Güvenlik
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-tg-cloud">
                Şifre Değiştir
              </div>
              <div className="text-xs text-tg-mist/60">
                Hesap güvenliğiniz için şifrenizi düzenli değiştirin
              </div>
            </div>
            <PasswordChangeDialog />
          </div>
          <Separator className="bg-white/[0.06]" />
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-tg-rose">
                Hesabı Sil
              </div>
              <div className="text-xs text-tg-mist/60">
                Bu işlem geri alınamaz
              </div>
            </div>
            <AccountDeleteDialog />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PasswordChangeDialog() {
  const [open, setOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const reset = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrent(false);
    setShowNew(false);
    setError("");
    setSuccess(false);
  };

  const handleSubmit = async () => {
    setError("");

    if (!currentPassword || !newPassword) {
      setError("Tüm alanları doldurun");
      return;
    }
    if (newPassword.length < 6) {
      setError("Yeni şifre en az 6 karakter olmalı");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Yeni şifreler eşleşmiyor");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/user/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Bir hata oluştu");
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        setOpen(false);
        reset();
      }, 1500);
    } catch {
      setError("Bir hata oluştu");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-white/10 text-tg-cloud"
        >
          Değiştir
        </Button>
      </DialogTrigger>
      <DialogContent className="border-white/[0.08] bg-tg-slate sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-tg-snow">
            Şifre Değiştir
          </DialogTitle>
        </DialogHeader>

        {success ? (
          <div className="flex flex-col items-center gap-2 py-6">
            <div className="flex size-12 items-center justify-center rounded-full bg-tg-emerald/15">
              <Check className="size-6 text-tg-emerald" />
            </div>
            <p className="text-sm font-medium text-tg-cloud">
              Şifreniz başarıyla değiştirildi
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-tg-cloud">Mevcut Şifre</Label>
              <div className="relative">
                <Input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="border-white/[0.08] bg-white/[0.03] pr-10 text-tg-cloud"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-tg-mist/50 hover:text-tg-mist"
                >
                  {showCurrent ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-tg-cloud">Yeni Şifre</Label>
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="border-white/[0.08] bg-white/[0.03] pr-10 text-tg-cloud"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-tg-mist/50 hover:text-tg-mist"
                >
                  {showNew ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-tg-mist/50">En az 6 karakter</p>
            </div>

            <div className="space-y-2">
              <Label className="text-tg-cloud">Yeni Şifre (Tekrar)</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-lg bg-tg-rose/10 px-3 py-2 text-sm text-tg-rose">
                <AlertCircle className="size-4 shrink-0" />
                {error}
              </div>
            )}

            <Button
              className="w-full"
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving && <Loader2 className="mr-1.5 size-4 animate-spin" />}
              Şifreyi Değiştir
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function AccountDeleteDialog() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const canDelete = password.length >= 6 && confirmation === "HESABIMI SIL";

  const handleDelete = async () => {
    if (!canDelete) return;
    setError("");
    setDeleting(true);

    try {
      const res = await fetch("/api/user/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Bir hata oluştu");
        return;
      }

      window.location.href = "/";
    } catch {
      setError("Bağlantı hatası");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setPassword(""); setConfirmation(""); setError(""); } }}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm">
          Hesabı Sil
        </Button>
      </DialogTrigger>
      <DialogContent className="border-white/[0.08] bg-tg-slate sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-tg-rose">
            Hesabı Kalıcı Olarak Sil
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg bg-tg-rose/10 border border-tg-rose/20 px-3 py-2 text-sm text-tg-rose">
            <p className="font-medium">Bu işlem geri alınamaz!</p>
            <p className="mt-1 text-xs opacity-80">
              Tüm verileriniz (raporlar, uyarılar, izleme kuralları, takip edilen ülkeler) kalıcı olarak silinecektir.
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-tg-cloud">Mevcut Şifreniz</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Şifrenizi girin"
              className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-tg-cloud">
              Onaylamak için <span className="font-mono text-tg-rose">HESABIMI SIL</span> yazın
            </Label>
            <Input
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              placeholder="HESABIMI SIL"
              className="border-white/[0.08] bg-white/[0.03] text-tg-cloud"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-tg-rose/10 px-3 py-2 text-sm text-tg-rose">
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          )}

          <Button
            variant="destructive"
            className="w-full"
            onClick={handleDelete}
            disabled={!canDelete || deleting}
          >
            {deleting && <Loader2 className="mr-1.5 size-4 animate-spin" />}
            Hesabımı Kalıcı Olarak Sil
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

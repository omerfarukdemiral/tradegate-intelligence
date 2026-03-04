"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const benefits = [
  "14 gün ücretsiz deneme",
  "Kredi kartı gerekmez",
  "190+ ülke verisi",
];

export default function RegisterPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!firstName || !lastName || !email || !password) {
      setError("Lütfen tüm zorunlu alanları doldurun");
      return;
    }

    if (password.length < 8) {
      setError("Şifre en az 8 karakter olmalıdır");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, firstName, lastName, company }),
      });

      const data = await res.json();

      if (!res.ok) {
        setLoading(false);
        setError(data.error || "Kayıt başarısız");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setLoading(false);
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    }
  }

  return (
    <div>
      <h1 className="font-serif text-2xl font-medium text-tg-snow">
        Ücretsiz hesap oluşturun
      </h1>
      <p className="mt-2 text-sm text-tg-mist">
        14 gün ücretsiz deneyin — kart bilgisi gerekmez
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        {benefits.map((b) => (
          <div
            key={b}
            className="flex items-center gap-1.5 rounded-full border border-tg-emerald/15 bg-tg-emerald/[0.06] px-3 py-1"
          >
            <Check className="size-3 text-tg-emerald" />
            <span className="text-xs text-tg-emerald">{b}</span>
          </div>
        ))}
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-tg-rose/20 bg-tg-rose/[0.06] px-4 py-3 text-sm text-tg-rose">
          {error}
        </div>
      )}

      <div className="mt-8 space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-sm text-tg-cloud">
                Ad
              </Label>
              <Input
                id="firstName"
                placeholder="Ahmet"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                disabled={loading}
                className="h-11 border-white/[0.08] bg-white/[0.03] text-tg-cloud placeholder:text-tg-mist/40"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-sm text-tg-cloud">
                Soyad
              </Label>
              <Input
                id="lastName"
                placeholder="Yılmaz"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                disabled={loading}
                className="h-11 border-white/[0.08] bg-white/[0.03] text-tg-cloud placeholder:text-tg-mist/40"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="company" className="text-sm text-tg-cloud">
              Firma Adı
            </Label>
            <Input
              id="company"
              placeholder="Firma A.Ş."
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              disabled={loading}
              className="h-11 border-white/[0.08] bg-white/[0.03] text-tg-cloud placeholder:text-tg-mist/40"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm text-tg-cloud">
              İş E-postası
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="ahmet@firma.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="h-11 border-white/[0.08] bg-white/[0.03] text-tg-cloud placeholder:text-tg-mist/40"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm text-tg-cloud">
              Şifre
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="h-11 border-white/[0.08] bg-white/[0.03] text-tg-cloud placeholder:text-tg-mist/40"
            />
            <p className="text-xs text-tg-mist/50">En az 8 karakter</p>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="h-11 w-full bg-tg-emerald text-white hover:bg-tg-emerald/90"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Hesap oluşturuluyor...
              </>
            ) : (
              "Ücretsiz Hesap Oluştur"
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-white/[0.08]" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-tg-slate px-3 text-tg-mist/50">veya</span>
          </div>
        </div>

        {/* Google OAuth */}
        <Button
          variant="outline"
          className="h-11 w-full border-white/[0.08] bg-white/[0.03] text-tg-cloud hover:bg-white/[0.06]"
          onClick={() => {
            window.location.href = "/api/auth/google";
          }}
          disabled={loading}
        >
          <svg className="mr-2 size-4" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
          </svg>
          Google ile Kayıt Ol
        </Button>
      </div>

      <p className="mt-6 text-center text-xs text-tg-mist/60">
        Kayıt olarak{" "}
        <a href="#" className="text-tg-sky hover:underline">
          Kullanım Koşullarını
        </a>{" "}
        ve{" "}
        <a href="#" className="text-tg-sky hover:underline">
          Gizlilik Politikasını
        </a>{" "}
        kabul etmiş olursunuz.
      </p>

      <p className="mt-4 text-center text-sm text-tg-mist">
        Zaten hesabınız var mı?{" "}
        <Link
          href="/login"
          className="font-medium text-tg-emerald hover:underline"
        >
          Giriş Yapın
        </Link>
      </p>
    </div>
  );
}

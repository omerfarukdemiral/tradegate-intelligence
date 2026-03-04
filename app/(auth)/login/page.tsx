"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[300px] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-tg-emerald" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/dashboard";

  const [email, setEmail] = useState("demo@tradegate.io");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(() => {
    const err = searchParams.get("error");
    if (err === "auth") return "Kimlik doğrulama başarısız. Lütfen tekrar deneyin.";
    if (err === "expired") return "Oturumunuz sona erdi. Lütfen tekrar giriş yapın.";
    return "";
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("E-posta ve şifre alanları zorunludur");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setLoading(false);
        setError(data.error || "Giriş başarısız");
        return;
      }

      router.push(redirectTo);
      router.refresh();
    } catch {
      setLoading(false);
      setError("Bağlantı hatası. Lütfen tekrar deneyin.");
    }
  }

  return (
    <div>
      <h1 className="font-serif text-2xl font-medium text-tg-snow">
        Tekrar hoş geldiniz
      </h1>
      <p className="mt-2 text-sm text-tg-mist">
        Hesabınıza giriş yapın ve ihracat analizlerinize devam edin
      </p>

      {/* Demo login info */}
      <div className="mt-4 rounded-lg border border-tg-emerald/20 bg-tg-emerald/[0.06] px-4 py-3">
        <div className="text-xs font-semibold text-tg-emerald">Demo Hesap</div>
        <div className="mt-1 text-xs text-tg-mist">
          E-posta: demo@tradegate.io &middot; Şifre: demo1234
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-tg-rose/20 bg-tg-rose/[0.06] px-4 py-3 text-sm text-tg-rose">
          {error}
        </div>
      )}

      <div className="mt-6 space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm text-tg-cloud">
              E-posta
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="ornek@firma.com"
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
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="h-11 w-full bg-tg-emerald text-white hover:bg-tg-emerald/90"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Giriş yapılıyor...
              </>
            ) : (
              "Giriş Yap"
            )}
          </Button>
        </form>
      </div>

      <p className="mt-8 text-center text-sm text-tg-mist">
        Hesabınız yok mu?{" "}
        <Link
          href="/register"
          className="font-medium text-tg-emerald hover:underline"
        >
          Ücretsiz Kayıt Olun
        </Link>
      </p>
    </div>
  );
}

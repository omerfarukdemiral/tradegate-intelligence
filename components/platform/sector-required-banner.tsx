"use client";

import Link from "next/link";
import { Building2, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function SectorRequiredBanner() {
  const { user } = useAuth();

  if (!user || user.profileCompleted) return null;

  return (
    <div className="rounded-lg border border-tg-violet/20 bg-tg-violet/[0.05] p-4">
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-tg-violet/15">
          <Building2 className="size-4.5 text-tg-violet" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-tg-cloud">
            Sektörel pazar analizi için firma profilinizi tamamlayın
          </p>
          <p className="mt-0.5 text-xs text-tg-mist">
            Sektör ve ürün bilgilerinizi girerek size özel pazar verileri,
            rakip analizi ve pazar uygunluk skoru görün.
          </p>
          <Link
            href="/ayarlar"
            className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-tg-violet hover:text-tg-violet/80 transition-colors"
          >
            Profili Tamamla
            <ArrowRight className="size-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

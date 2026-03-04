"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PlatformError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex h-[400px] flex-col items-center justify-center text-center">
      <div className="flex size-14 items-center justify-center rounded-xl bg-tg-rose/10">
        <AlertTriangle className="size-7 text-tg-rose" />
      </div>
      <h2 className="mt-4 font-serif text-lg font-medium text-tg-snow">
        Bir hata oluştu
      </h2>
      <p className="mt-1 max-w-md text-sm text-tg-mist">
        {error.message || "Sayfa yüklenirken beklenmeyen bir hata oluştu."}
      </p>
      {error.digest && (
        <p className="mt-1 text-[11px] text-tg-mist/40">
          Hata kodu: {error.digest}
        </p>
      )}
      <Button size="sm" className="mt-4" onClick={reset}>
        Tekrar Dene
      </Button>
    </div>
  );
}

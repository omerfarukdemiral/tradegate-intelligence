import Link from "next/link";
import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PlatformNotFound() {
  return (
    <div className="flex h-[400px] flex-col items-center justify-center text-center">
      <div className="flex size-14 items-center justify-center rounded-xl bg-tg-sky/10">
        <Globe className="size-7 text-tg-sky" />
      </div>
      <h2 className="mt-4 font-serif text-lg font-medium text-tg-snow">
        Sayfa Bulunamadı
      </h2>
      <p className="mt-1 text-sm text-tg-mist">
        Aradığınız sayfa mevcut değil veya taşınmış olabilir.
      </p>
      <Button size="sm" className="mt-4" asChild>
        <Link href="/dashboard">Dashboard&apos;a Dön</Link>
      </Button>
    </div>
  );
}

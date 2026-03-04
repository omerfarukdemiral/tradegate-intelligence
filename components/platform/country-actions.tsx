"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CountryActionsProps {
  country: {
    code: string;
    name?: string;
    flag?: string;
    riskLevel?: string;
    riskScore?: number;
    currency?: string;
    gdp?: string;
    inflation?: string | null;
    businessDays?: number;
    holidays?: number;
  };
}

export function CountryActions({ country }: CountryActionsProps) {
  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        className="border-white/10 text-tg-cloud"
        asChild
      >
        <Link href="/karsilastir">Karşılaştır</Link>
      </Button>
      <Button size="sm" asChild>
        <Link href={`/aksiyon/${country.code}`}>
          <FileText className="mr-1.5 size-4" />
          Aksiyon Kartı
        </Link>
      </Button>
    </div>
  );
}

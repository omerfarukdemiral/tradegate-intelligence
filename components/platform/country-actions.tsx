"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ActionCardDialog } from "./action-card-dialog";

interface CountryActionsProps {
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
      <ActionCardDialog country={country} />
    </div>
  );
}

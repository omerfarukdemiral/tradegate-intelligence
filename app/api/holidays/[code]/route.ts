import { NextResponse } from "next/server";
import {
  getUpcomingHolidays,
  getBusinessDays,
} from "@/lib/api/nager-date";
import { cached, TTL } from "@/lib/cache";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const { searchParams } = new URL(request.url);
  const days = parseInt(searchParams.get("days") || "90");

  if (!code || code.length !== 2) {
    return NextResponse.json(
      { error: "Geçerli bir ülke kodu giriniz" },
      { status: 400 }
    );
  }

  const upper = code.toUpperCase();
  const holidays = await cached(`holidays:${upper}:${days}`, TTL.MEDIUM, () =>
    getUpcomingHolidays(upper, days)
  );

  // Önümüzdeki 30 gün için iş günü hesapla
  const now = new Date();
  const thirtyDaysLater = new Date();
  thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
  const dateKey = now.toISOString().slice(0, 10);
  const businessDays = await cached(
    `bizdays:${upper}:${dateKey}`,
    TTL.MEDIUM,
    () => getBusinessDays(upper, now, thirtyDaysLater)
  );

  return NextResponse.json({
    countryCode: code.toUpperCase(),
    holidays,
    totalUpcoming: holidays.length,
    businessDaysNext30: businessDays,
  });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthToken, verifyToken } from "@/lib/auth";

async function getUserId(): Promise<string | null> {
  const token = await getAuthToken();
  if (!token) return null;
  const payload = verifyToken(token);
  return payload?.userId ?? null;
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const prefs = await prisma.notificationPreference.findUnique({
    where: { userId },
  });

  return NextResponse.json({
    prefs: prefs ?? {
      currencyAlerts: true,
      holidayAlerts: true,
      riskAlerts: true,
      weeklySummary: true,
    },
  });
}

export async function PUT(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { currencyAlerts, holidayAlerts, riskAlerts, weeklySummary } =
    await request.json();

  const prefs = await prisma.notificationPreference.upsert({
    where: { userId },
    update: { currencyAlerts, holidayAlerts, riskAlerts, weeklySummary },
    create: {
      userId,
      currencyAlerts: currencyAlerts ?? true,
      holidayAlerts: holidayAlerts ?? true,
      riskAlerts: riskAlerts ?? true,
      weeklySummary: weeklySummary ?? true,
    },
  });

  return NextResponse.json({ prefs });
}

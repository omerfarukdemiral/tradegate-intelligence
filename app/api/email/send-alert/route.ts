import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "@/lib/api-auth";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/resend";
import { alertEmail } from "@/lib/email/templates";

export async function POST(request: NextRequest) {
  const auth = await getAuthUser();
  if (!auth) {
    return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  }

  try {
    const { alertIds } = await request.json();

    const user = await prisma.user.findUnique({
      where: { id: auth.userId },
      select: { firstName: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ error: "Kullanıcı bulunamadı" }, { status: 404 });
    }

    // Bildirim tercihi kontrol
    const prefs = await prisma.notificationPreference.findUnique({
      where: { userId: auth.userId },
    });

    // Eğer tüm uyarı tipleri kapalıysa gönderme
    if (prefs && !prefs.currencyAlerts && !prefs.holidayAlerts && !prefs.riskAlerts) {
      return NextResponse.json({ sent: false, reason: "Bildirimler kapalı" });
    }

    // Alert verilerini al
    const whereClause = alertIds?.length
      ? { id: { in: alertIds as string[] }, userId: auth.userId }
      : { userId: auth.userId, resolved: false };

    const alerts = await prisma.alert.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    if (alerts.length === 0) {
      return NextResponse.json({ sent: false, reason: "Gönderilecek uyarı yok" });
    }

    const { subject, html } = alertEmail(
      user.firstName,
      alerts.map((a) => ({
        title: a.title,
        description: a.description,
        severity: a.severity,
      }))
    );

    const result = await sendEmail({ to: user.email, subject, html });
    return NextResponse.json({ sent: result.success, id: result.id ?? null });
  } catch {
    return NextResponse.json(
      { error: "Email gönderilemedi" },
      { status: 500 }
    );
  }
}

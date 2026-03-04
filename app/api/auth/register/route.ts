import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, signToken, setAuthCookie } from "@/lib/auth";
import { sendEmail } from "@/lib/email/resend";
import { welcomeEmail } from "@/lib/email/templates";

export async function POST(request: NextRequest) {
  try {
    const { email, password, firstName, lastName, company } =
      await request.json();

    if (!email || !password || !firstName || !lastName) {
      return NextResponse.json(
        { error: "Tüm zorunlu alanları doldurun" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Şifre en az 8 karakter olmalıdır" },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "Bu e-posta adresi zaten kayıtlı" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        company: company || null,
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        notificationPrefs: {
          create: {
            currencyAlerts: true,
            holidayAlerts: true,
            riskAlerts: true,
            weeklySummary: true,
          },
        },
        watchedCountries: {
          create: [
            {
              countryCode: "DE",
              countryName: "Almanya",
              flag: "🇩🇪",
              currencyCode: "EUR",
            },
            {
              countryCode: "GB",
              countryName: "Birleşik Krallık",
              flag: "🇬🇧",
              currencyCode: "GBP",
            },
            {
              countryCode: "US",
              countryName: "ABD",
              flag: "🇺🇸",
              currencyCode: "USD",
            },
          ],
        },
      },
    });

    const token = signToken({ userId: user.id, email: user.email });
    await setAuthCookie(token);

    // Hoş geldin emaili gönder (arka planda, hata olursa yoksay)
    const welcome = welcomeEmail(user.firstName);
    sendEmail({ to: user.email, subject: welcome.subject, html: welcome.html }).catch(() => {});

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        company: user.company,
        plan: user.plan,
        trialEndsAt: user.trialEndsAt,
        onboardingDone: user.onboardingDone,
        sector: null,
        hsCode: null,
        companySize: null,
        exportExperience: null,
        annualRevenue: null,
        primaryProducts: null,
        targetRegions: null,
        profileCompleted: false,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Sunucu hatası" },
      { status: 500 }
    );
  }
}

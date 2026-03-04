import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { signToken, setAuthCookie } from "@/lib/auth";
import { sendEmail } from "@/lib/email/resend";
import { welcomeEmail } from "@/lib/email/templates";

interface GoogleTokenResponse {
  access_token: string;
  id_token: string;
  token_type: string;
}

interface GoogleUserInfo {
  sub: string;
  email: string;
  email_verified: boolean;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
}

/**
 * Google OAuth callback — code → token → user info → login/register
 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (!code) {
    return NextResponse.redirect(`${appUrl}/login?error=oauth_denied`);
  }

  try {
    // 1. Code → Token değişimi
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${appUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);
    }

    const tokenData: GoogleTokenResponse = await tokenRes.json();

    // 2. Token → User bilgisi
    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);
    }

    const googleUser: GoogleUserInfo = await userRes.json();

    // 3. Mevcut kullanıcı kontrolü (email veya oauth_id ile)
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: googleUser.email },
          { oauthProvider: "google", oauthId: googleUser.sub },
        ],
      },
    });

    let isNewUser = false;

    if (user) {
      // Mevcut kullanıcı — OAuth bilgilerini güncelle
      if (!user.oauthProvider) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            oauthProvider: "google",
            oauthId: googleUser.sub,
            avatarUrl: googleUser.picture,
          },
        });
      }
    } else {
      // Yeni kullanıcı oluştur
      isNewUser = true;
      user = await prisma.user.create({
        data: {
          email: googleUser.email,
          firstName: googleUser.given_name || googleUser.name.split(" ")[0],
          lastName: googleUser.family_name || googleUser.name.split(" ").slice(1).join(" ") || "",
          oauthProvider: "google",
          oauthId: googleUser.sub,
          avatarUrl: googleUser.picture,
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
              { countryCode: "DE", countryName: "Almanya", flag: "🇩🇪", currencyCode: "EUR" },
              { countryCode: "GB", countryName: "Birleşik Krallık", flag: "🇬🇧", currencyCode: "GBP" },
              { countryCode: "US", countryName: "ABD", flag: "🇺🇸", currencyCode: "USD" },
            ],
          },
        },
      });
    }

    // 4. JWT token oluştur ve cookie'ye yaz
    const token = signToken({ userId: user.id, email: user.email });
    await setAuthCookie(token);

    // 5. Yeni kullanıcıya hoş geldin emaili
    if (isNewUser) {
      const welcome = welcomeEmail(user.firstName);
      sendEmail({ to: user.email, subject: welcome.subject, html: welcome.html }).catch(() => {});
    }

    // 6. Dashboard'a yönlendir
    const redirectUrl = isNewUser ? `${appUrl}/dashboard` : `${appUrl}/dashboard`;
    return NextResponse.redirect(redirectUrl);
  } catch {
    return NextResponse.redirect(`${appUrl}/login?error=oauth_failed`);
  }
}

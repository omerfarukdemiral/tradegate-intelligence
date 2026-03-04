import { NextRequest, NextResponse } from "next/server";
import { jwtVerify, errors } from "jose";

const PROTECTED_PATHS = [
  "/dashboard",
  "/ulke",
  "/karsilastir",
  "/rapor",
  "/izleme",
  "/ayarlar",
  "/aksiyon",
];

const AUTH_PATHS = ["/login", "/register"];

function getJwtSecret() {
  const secret = process.env.JWT_SECRET || "tradegate-dev-secret";
  return new TextEncoder().encode(secret);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Proxy API requests to backend service (only in frontend container)
  const backendUrl = process.env.BACKEND_URL;
  if (backendUrl && pathname.startsWith("/api/")) {
    const destination = new URL(pathname + request.nextUrl.search, backendUrl);
    return NextResponse.rewrite(destination);
  }

  const token = request.cookies.get("tg-token")?.value;

  let isAuthenticated = false;
  let tokenExpired = false;
  if (token) {
    try {
      await jwtVerify(token, getJwtSecret());
      isAuthenticated = true;
    } catch (err) {
      if (err instanceof errors.JWTExpired) tokenExpired = true;
    }
  }

  // Protected routes — redirect to login
  const isProtected = PROTECTED_PATHS.some((p) => pathname.startsWith(p));
  if (isProtected && !isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    if (tokenExpired) url.searchParams.set("error", "expired");
    const response = NextResponse.redirect(url);
    // Clear invalid/expired token cookie
    if (token) response.cookies.delete("tg-token");
    return response;
  }

  // Auth pages — redirect to dashboard if already logged in
  const isAuthPage = AUTH_PATHS.some((p) => pathname.startsWith(p));
  if (isAuthPage && isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

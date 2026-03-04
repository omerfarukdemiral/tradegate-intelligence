import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "./db";

const JWT_SECRET = process.env.JWT_SECRET || "tradegate-dev-secret";
const COOKIE_NAME = "tg-token";

export interface JWTPayload {
  userId: string;
  email: string;
}

// ─── Password ───

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ─── JWT ───

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

// ─── Cookie helpers (server) ───

export async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "";
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: appUrl.startsWith("https://"),
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}

// ─── Session ───

export async function getCurrentUser() {
  const token = await getAuthToken();
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      company: true,
      plan: true,
      trialEndsAt: true,
      onboardingDone: true,
      subscriptionStatus: true,
      sector: true,
      hsCode: true,
      companySize: true,
      exportExperience: true,
      annualRevenue: true,
      primaryProducts: true,
      targetRegions: true,
      profileCompleted: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user;
}

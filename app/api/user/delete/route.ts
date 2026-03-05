import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  getAuthToken,
  verifyToken,
  verifyPassword,
  clearAuthCookie,
} from "@/lib/auth";

export async function DELETE(request: NextRequest) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { password } = await request.json();

  if (!password) {
    return NextResponse.json(
      { error: "Şifre gerekli" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { passwordHash: true },
  });

  if (!user || !user.passwordHash) {
    return NextResponse.json(
      { error: "Kullanıcı bulunamadı" },
      { status: 404 }
    );
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { error: "Şifre yanlış" },
      { status: 400 }
    );
  }

  // Cascade delete handles all related records (watchedCountries, reports, alerts, etc.)
  await prisma.user.delete({
    where: { id: payload.userId },
  });

  await clearAuthCookie();

  return NextResponse.json({ ok: true });
}

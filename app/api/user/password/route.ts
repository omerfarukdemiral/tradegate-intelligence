import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import {
  getAuthToken,
  verifyToken,
  verifyPassword,
  hashPassword,
} from "@/lib/auth";

export async function PUT(request: NextRequest) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { currentPassword, newPassword } = await request.json();

  if (!currentPassword || !newPassword) {
    return NextResponse.json(
      { error: "Mevcut ve yeni şifre gerekli" },
      { status: 400 }
    );
  }

  if (newPassword.length < 6) {
    return NextResponse.json(
      { error: "Yeni şifre en az 6 karakter olmalı" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { passwordHash: true },
  });

  if (!user || !user.passwordHash) {
    return NextResponse.json(
      { error: user ? "Bu hesap Google ile kayıtlı, şifre değiştirilemez" : "Kullanıcı bulunamadı" },
      { status: user ? 400 : 404 }
    );
  }

  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { error: "Mevcut şifre yanlış" },
      { status: 400 }
    );
  }

  const newHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: payload.userId },
    data: { passwordHash: newHash },
  });

  return NextResponse.json({ ok: true });
}

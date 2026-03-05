import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("tg-token")?.value;
  if (!token) return NextResponse.json({ count: 0 });

  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ count: 0 });

  const [count, recent] = await Promise.all([
    prisma.alert.count({
      where: { userId: payload.userId, resolved: false },
    }),
    prisma.alert.findMany({
      where: { userId: payload.userId, resolved: false },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        type: true,
        title: true,
        severity: true,
        createdAt: true,
      },
    }),
  ]);

  return NextResponse.json({ count, recent });
}

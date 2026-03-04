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

  const alerts = await prisma.alert.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ alerts });
}

export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { type, title, description, severity } = await request.json();

  const alert = await prisma.alert.create({
    data: { userId, type, title, description, severity },
  });

  return NextResponse.json({ alert });
}

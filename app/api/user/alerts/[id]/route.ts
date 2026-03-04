import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthToken, verifyToken } from "@/lib/auth";

async function getUserId(): Promise<string | null> {
  const token = await getAuthToken();
  if (!token) return null;
  const payload = verifyToken(token);
  return payload?.userId ?? null;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();

  const alert = await prisma.alert.updateMany({
    where: { id, userId },
    data: {
      resolved: body.resolved ?? undefined,
      resolvedAt: body.resolved ? new Date() : undefined,
    },
  });

  return NextResponse.json({ ok: true, count: alert.count });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  await prisma.alert.deleteMany({
    where: { id, userId },
  });

  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthToken, verifyToken } from "@/lib/auth";

export async function PUT(request: NextRequest) {
  const token = await getAuthToken();
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { firstName, lastName, company } = await request.json();

  const user = await prisma.user.update({
    where: { id: payload.userId },
    data: {
      firstName: firstName ?? undefined,
      lastName: lastName ?? undefined,
      company: company ?? undefined,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      company: true,
      plan: true,
      trialEndsAt: true,
      onboardingDone: true,
    },
  });

  return NextResponse.json({ user });
}

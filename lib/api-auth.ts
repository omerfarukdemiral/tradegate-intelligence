import { prisma } from "@/lib/db";
import { getAuthToken, verifyToken } from "@/lib/auth";

/**
 * Get authenticated user's ID and plan from the request token.
 * Returns null if unauthenticated.
 */
export async function getAuthUser(): Promise<{
  userId: string;
  plan: string;
} | null> {
  const token = await getAuthToken();
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, plan: true, trialEndsAt: true },
  });

  if (!user) return null;

  return { userId: user.id, plan: user.plan };
}

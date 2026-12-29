import { getSessionUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

/**
 * Returns true only when the request carries a valid signed session cookie
 * AND the corresponding User record still exists in PostgreSQL.
 * Checking DB existence prevents a redirect loop between `/` and `/dashboard`
 * if a user row was deleted while a stale session cookie remains.
 */
export async function hasActiveUserSession(): Promise<boolean> {
  const userId = await getSessionUserId();
  if (!userId) return false;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  return Boolean(user);
}

import { and, eq, exists, or, sql, type SQL } from "drizzle-orm";
import { db, passage, question } from "@labas/db";
import { throwNotFound } from "./errors";

/**
 * A reading passage is visible when:
 * 1. It belongs to the authenticated user, or
 * 2. At least one linked question is public.
 */
export function buildPassageVisibilityCondition(userId?: string): SQL {
  const hasPublicQuestion = exists(
    db
      .select({ one: sql`1` })
      .from(question)
      .where(
        and(
          eq(question.passageId, passage.id),
          eq(question.isPublic, true),
        ),
      ),
  );

  if (!userId) {
    return hasPublicQuestion;
  }

  return or(eq(passage.creatorUserId, userId), hasPublicQuestion)!;
}

/**
 * Only the passage owner can bind questions to a passage ID.
 * Uses NOT_FOUND to avoid leaking whether another user's private passage exists.
 */
export async function assertPassageOwnership(
  passageId: string,
  userId: string,
): Promise<void> {
  const [row] = await db
    .select({ id: passage.id })
    .from(passage)
    .where(and(eq(passage.id, passageId), eq(passage.creatorUserId, userId)))
    .limit(1);

  if (!row) {
    throwNotFound("Passage");
  }
}

import { and, eq, gt, sql } from 'drizzle-orm';
import type { Database } from '@/db';
import { session } from '@/db/schema';

export const IDLE_SECONDS = 3600;
export const IDLE_MS = IDLE_SECONDS * 1000;
export const FRESH_MS = 5 * 60 * 1000;

export function isRecentSession(createdAt: Date, now = Date.now()) {
  const age = now - new Date(createdAt).getTime();
  return age >= 0 && age < FRESH_MS;
}

// Never extend an expired or revoked session, including concurrent requests.
// Use database time; do not trust timestamps supplied by the browser.
export async function touchSession(db: Database, id: string, userId: string) {
  const [updated] = await db.update(session)
    .set({
      expiresAt: sql`now() + interval '1 hour'`,
      updatedAt: sql`now()`,
    })
    .where(and(eq(session.id, id), eq(session.userId, userId),
      gt(session.expiresAt, sql`now()`),
      sql`${session.expiresAt} <= ${session.updatedAt} + interval '1 hour'`))
    .returning({ expiresAt: session.expiresAt });
  return updated?.expiresAt ?? null;
}

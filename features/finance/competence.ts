import 'server-only';
import { cookies } from 'next/headers';
import { monthSchema } from './schema';

export const COMPETENCE_COOKIE = 'finance-competence';

export async function readCompetence(userId: string) {
  const value = (await cookies()).get(COMPETENCE_COOKIE)?.value;
  const prefix = `${userId}:`;
  if (!value?.startsWith(prefix)) return undefined;
  const parsed = monthSchema.safeParse(value.slice(prefix.length));
  return parsed.success ? parsed.data : undefined;
}

export async function rememberCompetence(userId: string, month: unknown) {
  const value = monthSchema.parse(month);
  (await cookies()).set(COMPETENCE_COOKIE, `${userId}:${value}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.VERCEL === '1',
    path: '/',
    maxAge: 60 * 60 * 24 * 90,
  });
}

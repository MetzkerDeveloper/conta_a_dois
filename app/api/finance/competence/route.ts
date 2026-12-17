import { NextRequest } from 'next/server';
import { requireUser } from '@/features/household/queries';
import { monthSchema } from '@/features/finance/schema';
import { rememberCompetence } from '@/features/finance/competence';
import { safeCompetenceTarget } from '@/features/finance/legacy-competence';

export async function GET(request: NextRequest) {
  const user = await requireUser();
  const destination = safeCompetenceTarget(request.nextUrl.searchParams.get('target'));
  const month = monthSchema.safeParse(request.nextUrl.searchParams.get('month'));
  // Legacy URL compatibility only; never change a preference on speculative navigation.
  const purpose = [request.headers.get('purpose'), request.headers.get('sec-purpose')].join(' ');
  const prefetch = /prefetch|prerender/i.test(purpose) || request.headers.has('next-router-prefetch');
  if (!prefetch && request.headers.get('sec-fetch-site') !== 'cross-site' && month.success) await rememberCompetence(user.id, month.data);
  return new Response(null, {
    status: 303,
    headers: {
      Location: destination,
      'Cache-Control': 'private, no-store',
    },
  });
}

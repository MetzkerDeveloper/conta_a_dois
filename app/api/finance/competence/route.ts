import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/features/household/queries';
import { monthSchema } from '@/features/finance/schema';
import { rememberCompetence } from '@/features/finance/competence';

export async function GET(request: NextRequest) {
  const user = await requireUser();
  const target = request.nextUrl.searchParams.get('target') ?? '/casal';
  const url = new URL(target, request.nextUrl.origin);
  const safe = url.origin === request.nextUrl.origin &&
    (url.pathname === '/casal' || url.pathname.startsWith('/casal/'));
  const destination = safe ? url : new URL('/casal', request.nextUrl.origin);
  destination.searchParams.delete('mes');
  const month = monthSchema.safeParse(request.nextUrl.searchParams.get('month'));
  if (month.success) await rememberCompetence(user.id, month.data);
  const response = NextResponse.redirect(destination);
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  if (request.method !== 'GET' || !request.nextUrl.searchParams.has('mes')) {
    return NextResponse.next();
  }
  if (request.headers.has('next-router-prefetch') || request.headers.get('purpose') === 'prefetch') {
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  const month = url.searchParams.get('mes') ?? '';
  url.searchParams.delete('mes');
  const target = url.pathname + url.search;
  url.pathname = '/api/finance/competence';
  url.search = '';
  url.searchParams.set('month', month);
  url.searchParams.set('target', target);
  return NextResponse.redirect(url);
}

export const config = { matcher: '/casal/:path*' };

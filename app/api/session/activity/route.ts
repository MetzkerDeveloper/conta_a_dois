import { getAuth, isAuthConfigured } from '@/lib/auth';
import { getDb } from '@/db';
import { touchSession } from '@/lib/security/idle-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  if (!isAuthConfigured()) return Response.json({}, { status: 503, headers });
  if (request.headers.get('origin') !== new URL(process.env.AUTH_URL!).origin ||
    request.headers.get('x-session-activity') !== '1')
    return Response.json({}, { status: 403, headers });
  try {
    const current = await getAuth().api.getSession({ headers: request.headers });
    if (!current?.user.emailVerified)
      return Response.json({}, { status: 401, headers });
    const expiresAt = await touchSession(getDb(), current.session.id, current.user.id);
    if (!expiresAt) return Response.json({}, { status: 401, headers });
    // Refresh the existing signed cookie, not its value. The database remains authoritative.
    const secure = new URL(process.env.AUTH_URL!).protocol === 'https:';
    const name = secure ? '__Secure-better-auth.session_token' : 'better-auth.session_token';
    const token = request.headers.get('cookie')?.split(';').map(part => part.trim())
      .find(part => part.startsWith(name + '='));
    if (!token) return Response.json({}, { status: 401, headers });
    return Response.json({ expiresAt: expiresAt.toISOString() }, { headers: {
      ...headers, 'Set-Cookie': token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=3600' + (secure ? '; Secure' : ''),
    } });
  } catch {
    return Response.json({}, { status: 503, headers });
  }
}

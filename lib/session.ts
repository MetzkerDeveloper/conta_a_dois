import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { getAuth } from './auth';
import { verifySession } from './security/session-errors';

// React cache is scoped to the server render, never shared between users.
export const getSession = cache(async function getSession() {
  const requestHeaders = await headers();
  const current = await verifySession(() =>
    getAuth().api.getSession({ headers: requestHeaders }),
  );
  if (current && new Date(current.session.expiresAt).getTime() - new Date(current.session.updatedAt).getTime() > 3600_000 + 1000) return null;
  return current;
});

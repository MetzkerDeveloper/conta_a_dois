import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { getAuth } from './auth';
import { verifySession } from './security/session-errors';

// React cache is scoped to the server render, never shared between users.
export const getSession = cache(async function getSession() {
  const requestHeaders = await headers();
  return verifySession(() =>
    getAuth().api.getSession({ headers: requestHeaders }),
  );
});

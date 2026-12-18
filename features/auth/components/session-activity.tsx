'use client';

import { useEffect } from 'react';

export function SessionActivity({ expiresAt }: { expiresAt: string }) {
  useEffect(() => {
    let deadline = Date.parse(expiresAt);
    let lastSent = -Infinity;
    let pending = false;
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    const login = () => window.location.replace('/login?next=' + encodeURIComponent(window.location.pathname + window.location.search));
    // A different tab may have renewed the session. Check without renewing.
    const check = async () => {
      if (disposed || document.visibilityState !== 'visible') return;
      if (Date.now() < deadline) { schedule(); return; }
      try {
        const response = await fetch('/api/auth/get-session', { cache: 'no-store' });
        if (!response.ok) throw new Error();
        const current = await response.json();
        if (disposed) return;
        const next = Date.parse(current?.session?.expiresAt ?? '');
        if (!Number.isFinite(next) || next <= Date.now()) { login(); return; }
        deadline = next;
        schedule();
      } catch { if (!disposed) login(); }
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => void check(), Math.max(0, deadline - Date.now()));
    };
    const activity = async (event: Event) => {
      if (!event.isTrusted || document.visibilityState !== 'visible' || pending) return;
      if (Date.now() >= deadline) { void check(); return; }
      if (performance.now() - lastSent < 30_000) return;
      pending = true; lastSent = performance.now();
      try {
        const response = await fetch('/api/session/activity', {
          method: 'POST', headers: { 'x-session-activity': '1' }, cache: 'no-store',
        });
        if (disposed) return;
        if (response.status === 401) { login(); return; }
        if (!response.ok) return;
        const result = await response.json();
        const next = Date.parse(result.expiresAt);
        if (Number.isFinite(next)) { deadline = Math.max(deadline, next); schedule(); }
      } catch { /* no offline extension */ }
      finally { pending = false; }
    };
    const resume = () => { if (document.visibilityState === 'visible') void check(); };
    const events = ['pointerdown', 'keydown', 'input', 'wheel', 'touchstart'] as const;
    for (const event of events) document.addEventListener(event, activity, { passive: true });
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pageshow', resume);
    window.addEventListener('focus', resume);
    schedule();
    return () => {
      disposed = true; clearTimeout(timer);
      for (const event of events) document.removeEventListener(event, activity);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('pageshow', resume);
      window.removeEventListener('focus', resume);
    };
  }, [expiresAt]);
  return null;
}

export type SearchParams = Record<string, string | string[] | undefined>;

export function legacyCompetencePath(path: string, params: SearchParams) {
  if (params.mes === undefined) return null;
  const remaining = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key === 'mes' || value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) {
      remaining.append(key, item);
    }
  }
  const query = remaining.toString();
  const target = query ? `${path}?${query}` : path;
  return `/api/finance/competence?${new URLSearchParams({
    month: typeof params.mes === 'string' ? params.mes : '',
    target,
  })}`;
}

export function safeCompetenceTarget(target: string | null) {
  const base = 'https://internal.invalid';
  try {
    const url = new URL(target ?? '/casal', base);
    if (
      url.origin !== base ||
      !(url.pathname === '/casal' || url.pathname.startsWith('/casal/'))
    ) {
      return '/casal';
    }
    url.searchParams.delete('mes');
    return url.pathname + url.search;
  } catch {
    return '/casal';
  }
}

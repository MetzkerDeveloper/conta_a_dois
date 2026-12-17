import { describe, expect, it } from 'vitest';
import { legacyCompetencePath, safeCompetenceTarget } from './legacy-competence';

describe('legacy competence navigation', () => {
  it('does not redirect clean URLs', () => {
    expect(legacyCompetencePath('/casal/despesas', { busca: 'Conta' })).toBeNull();
  });

  it('keeps filters and removes only the month from the destination', () => {
    const path = legacyCompetencePath('/casal/despesas', {
      mes: '2026-11',
      busca: 'Conta de luz',
      status: 'pending',
      pagina: '2',
    });
    const url = new URL(path!, 'http://127.0.0.1:3101');
    expect(url.origin).toBe('http://127.0.0.1:3101');
    expect(url.searchParams.get('month')).toBe('2026-11');
    expect(safeCompetenceTarget(url.searchParams.get('target'))).toBe(
      '/casal/despesas?busca=Conta+de+luz&status=pending&pagina=2',
    );
  });

  it('rejects external and unrelated destinations', () => {
    for (const target of ['https://evil.example/casal', '//evil.example/casal', '/login', '/casal/../api/auth', '/casal-outro']) {
      expect(safeCompetenceTarget(target)).toBe('/casal');
    }
    expect(safeCompetenceTarget('/casal/rendas?mes=2026-11')).toBe('/casal/rendas');
  });
});

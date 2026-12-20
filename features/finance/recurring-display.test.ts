import { describe, expect, it } from 'vitest';
import { recurringStatus, shortCompetence } from './recurring-display';

describe('apresentação de recorrências', () => {
  const item = { active: true, startMonth: '2026-12-01', endMonth: '2027-02-01' };
  it('inclui a competência final e diferencia recorrências futuras', () => {
    expect(recurringStatus(item, '2026-11')).toBe('scheduled');
    expect(recurringStatus(item, '2026-12')).toBe('active');
    expect(recurringStatus(item, '2027-02')).toBe('active');
    expect(recurringStatus(item, '2027-03')).toBe('ended');
  });
  it('preserva o estado de pausa e a repetição sem prazo', () => {
    expect(recurringStatus({ ...item, active: false }, '2027-03')).toBe('paused');
    expect(recurringStatus({ ...item, endMonth: null }, '2027-03')).toBe('active');
    expect(shortCompetence(item.startMonth)).toBe('12/2026');
  });
});

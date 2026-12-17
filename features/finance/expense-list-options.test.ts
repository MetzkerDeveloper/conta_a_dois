import { expect, it } from 'vitest';
import { isOverdue, todayInSaoPaulo } from './expense-list-options';

it('usa a data civil de São Paulo e não considera vencida uma conta paga ou que vence hoje', () => {
  const today = todayInSaoPaulo(new Date('2026-12-17T01:00:00Z'));
  expect(today).toBe('2026-12-16');
  expect(isOverdue('2026-12-15', null, today)).toBe(true);
  expect(isOverdue(today, null, today)).toBe(false);
  expect(isOverdue('2026-12-15', 'payer', today)).toBe(false);
});

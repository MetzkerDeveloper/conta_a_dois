import { expect, it } from 'vitest';
import { z } from 'zod';
import { normalizeMoneyInput } from './components/money-input-value';
import { financeFieldErrors } from './form-errors';

it('normaliza valores brasileiros sem arredondar ou reinterpretar valores inválidos', () => {
  expect(normalizeMoneyInput('1234,5')).toBe('1.234,50');
  expect(normalizeMoneyInput('0')).toBe('0,00');
  expect(normalizeMoneyInput('12.34')).toBe('12.34');
  expect(normalizeMoneyInput('')).toBe('');
});
it('mantém os caminhos de validação de campos e rendas extras', () => {
  const result = z.object({ amount: z.number(), extraEntries: z.array(z.object({ amount: z.number() })) }).safeParse({ amount: 'x', extraEntries: [{ amount: 'x' }] });
  if (result.success) throw new Error('expected validation error');
  expect(Object.keys(financeFieldErrors(result.error))).toEqual(['amount', 'extraEntries.0.amount']);
});

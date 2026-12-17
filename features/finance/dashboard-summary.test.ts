import { describe, expect, it } from 'vitest';
import { percentageTenths, summarizeCategories } from './dashboard-summary';

describe('dashboard summary', () => {
  it('groups all expenses by category using integer cents', () => {
    expect(summarizeCategories(
      [{ categoryId: 'a', amountCents: 101 }, { categoryId: 'a', amountCents: 202 }, { categoryId: 'b', amountCents: 99 }],
      [{ id: 'a', name: 'Moradia' }],
    )).toEqual([
      { id: 'a', label: 'Moradia', cents: 303 },
      { id: 'b', label: 'Categoria não disponível', cents: 99 },
    ]);
  });
  it('handles empty totals and rounds percentages without floating-point money', () => {
    expect(percentageTenths(0, 0)).toBe(0);
    expect(percentageTenths(375000, 525000)).toBe(714);
    expect(percentageTenths(100, 100)).toBe(1000);
  });
});

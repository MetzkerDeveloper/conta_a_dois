export type BreakdownItem = { id: string; label: string; cents: number };

export function summarizeCategories(
  expenses: { categoryId: string; amountCents: number }[],
  categories: { id: string; name: string }[],
): BreakdownItem[] {
  const names = new Map(categories.map((category) => [category.id, category.name]));
  const amounts = new Map<string, bigint>();
  for (const expense of expenses) {
    amounts.set(expense.categoryId, (amounts.get(expense.categoryId) ?? 0n) + BigInt(expense.amountCents));
  }
  return Array.from(amounts, ([id, amount]) => {
    const cents = Number(amount);
    if (!Number.isSafeInteger(cents)) throw new Error('Total de categoria inválido.');
    return { id, label: names.get(id) ?? 'Categoria não disponível', cents };
  }).sort((a, b) => b.cents - a.cents || a.label.localeCompare(b.label, 'pt-BR'));
}

export function percentageTenths(part: number, total: number): number {
  if (total <= 0) return 0;
  return Number((BigInt(part) * 1000n + BigInt(total) / 2n) / BigInt(total));
}

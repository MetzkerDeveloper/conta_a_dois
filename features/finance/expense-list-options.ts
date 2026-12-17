export const expenseSorts = ['due', 'due-desc', 'amount-desc', 'amount-asc', 'name'] as const;

export function todayInSaoPaulo(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    timeZone: 'America/Sao_Paulo',
  }).formatToParts(now);
  return ['year', 'month', 'day'].map((type) =>
    parts.find((part) => part.type === type)!.value,
  ).join('-');
}

export function isOverdue(dueDate: string, paidByUserId: string | null, today: string) {
  return !paidByUserId && dueDate < today;
}

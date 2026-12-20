export type RecurringStatus = 'active' | 'scheduled' | 'paused' | 'ended';

export function recurringStatus(
  item: { active: boolean; startMonth: string; endMonth: string | null },
  month: string,
): RecurringStatus {
  if (!item.active) return 'paused';
  if (item.endMonth && month > item.endMonth.slice(0, 7)) return 'ended';
  if (month < item.startMonth.slice(0, 7)) return 'scheduled';
  return 'active';
}

export function shortCompetence(value: string): string {
  return `${value.slice(5, 7)}/${value.slice(0, 4)}`;
}

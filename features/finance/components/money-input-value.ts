import { parseMoney, formatMoney } from '@/lib/money';

// Preserve invalid input for validation; never guess at a decimal separator.
export function normalizeMoneyInput(value: string): string {
  try {
    return formatMoney(parseMoney(value)).replace(/R\$\s*/, '');
  } catch {
    return value;
  }
}

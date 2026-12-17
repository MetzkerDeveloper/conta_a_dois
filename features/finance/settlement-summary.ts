export type SettlementStatus = 'pending' | 'confirmed' | 'cancelled';
export function settlementTotals(items: readonly { status: SettlementStatus; amountCents: number }[]) {
  const totals = { pending: 0n, confirmed: 0n, cancelled: 0n };
  for (const item of items) {
    if (!Number.isSafeInteger(item.amountCents) || item.amountCents < 0) throw new Error('Valor de repasse inválido.');
    totals[item.status] += BigInt(item.amountCents);
  }
  return totals;
}

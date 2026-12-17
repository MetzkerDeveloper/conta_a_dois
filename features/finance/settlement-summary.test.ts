import { expect, it } from 'vitest';
import { settlementTotals } from './settlement-summary';
it('separa repasses confirmados, pendentes e cancelados sem arredondar centavos', () => {
  expect(settlementTotals([{status:'confirmed',amountCents:1001},{status:'pending',amountCents:200},{status:'confirmed',amountCents:99},{status:'cancelled',amountCents:500}])).toEqual({confirmed:1100n,pending:200n,cancelled:500n});
  expect(settlementTotals([])).toEqual({confirmed:0n,pending:0n,cancelled:0n});
});

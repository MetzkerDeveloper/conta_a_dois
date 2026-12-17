import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import {
  categories,
  expenses,
  financialMonths,
  householdMembers,
  households,
  incomes,
  incomeDefaults,
  recurringExpenses,
  recurringOccurrences,
  settlements,
  user as users,
} from '@/db/schema';
import { requireUser } from '@/features/household/queries';

export async function GET() {
  const actor = await requireUser('/perfil');
  const db = getDb();
  const payload = await db.transaction(async (tx) => {
  const [profile] = await tx
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      createdAt: users.createdAt,
      consentedAt: users.consentedAt,
      privacyVersion: users.privacyVersion,
    })
    .from(users)
    .where(eq(users.id, actor.id))
    .limit(1);
  const [membership] = await tx
    .select({ householdId: householdMembers.householdId })
    .from(householdMembers)
    .where(eq(householdMembers.userId, actor.id))
    .limit(1);

  const shared = membership
    ? await (async () => {
        const householdId = membership.householdId;
        const [
          household,
          members,
          incomeRows,
          incomeDefaultRows,
          expenseRows,
          categoryRows,
          recurringRows,
          occurrenceRows,
          closingRows,
          settlementRows,
        ] = await Promise.all([
          tx.select().from(households).where(eq(households.id, householdId)),
          tx
            .select()
            .from(householdMembers)
            .where(eq(householdMembers.householdId, householdId)),
          tx.select().from(incomes).where(eq(incomes.householdId, householdId)),
          tx
            .select()
            .from(incomeDefaults)
            .where(eq(incomeDefaults.householdId, householdId)),
          tx
            .select()
            .from(expenses)
            .where(eq(expenses.householdId, householdId)),
          tx
            .select()
            .from(categories)
            .where(eq(categories.householdId, householdId)),
          tx
            .select()
            .from(recurringExpenses)
            .where(eq(recurringExpenses.householdId, householdId)),
          tx
            .select()
            .from(recurringOccurrences)
            .where(eq(recurringOccurrences.householdId, householdId)),
          tx
            .select()
            .from(financialMonths)
            .where(eq(financialMonths.householdId, householdId)),
          tx
            .select()
            .from(settlements)
            .where(eq(settlements.householdId, householdId)),
        ]);
        return {
          household: household[0] ?? null,
          members,
          incomes: incomeRows,
          incomeDefaults: incomeDefaultRows,
          expenses: expenseRows,
          categories: categoryRows,
          recurringExpenses: recurringRows,
          recurringOccurrences: occurrenceRows,
          monthClosings: closingRows,
          settlements: settlementRows,
        };
      })()
    : null;

  return {
    format: 'contas-a-dois-export-v1',
    exportedAt: new Date().toISOString(),
    notice:
      'Os dados financeiros do casal são compartilhados entre os membros.',
    account: profile ?? null,
    household: shared,
  };
  }, { isolationLevel: 'repeatable read', accessMode: 'read only' });
  const body = JSON.stringify(payload, null, 2);
  return new Response(body, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="contas-a-dois-${new Date().toISOString().slice(0, 10)}.json"`,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

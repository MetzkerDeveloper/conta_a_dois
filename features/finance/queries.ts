import 'server-only';
import { getFinancialHistory } from './history';
import { redirect } from 'next/navigation';
import { getDb, type Database } from '@/db';
import { requireUser } from '@/features/household/queries';
import { currentMonth } from './month';
import { readCompetence } from './competence';
import { legacyCompetencePath, type SearchParams } from './legacy-competence';
export type { SearchParams } from './legacy-competence';
import { getMonthlyFinance, MissingHouseholdError } from './service';
import {
  getFinanceSettings,
  getFinanceIncomes,
  getExpenseEditor,
  getFinanceRecurring,
  getExpenseList,
} from './read-models';

async function loadForUser<T extends object>(
  path: string,
  params: SearchParams,
  read: (db: Database, userId: string, month: string) => Promise<T>,
) {
  const user = await requireUser();
  const legacyPath = legacyCompetencePath(path, params);
  if (legacyPath) redirect(legacyPath);
  try {
    const data = await read(
      getDb(),
      user.id,
      (await readCompetence(user.id)) ?? currentMonth(),
    );
    return { ...data, userId: user.id };
  } catch (error) {
    if (error instanceof MissingHouseholdError) redirect('/comecar');
    throw error;
  }
}
export function loadFinance(params: SearchParams) {
  return loadForUser('/casal', params, (db, userId, month) =>
    getMonthlyFinance(db, userId, month, 'dashboard'),
  );
}
export function loadSettlements(params: SearchParams) {
  return loadForUser('/casal/repasses', params, (db, userId, month) =>
    getMonthlyFinance(db, userId, month, 'settlements'),
  );
}
export function loadIncomes(params: SearchParams) {
  return loadForUser('/casal/rendas', params, getFinanceIncomes);
}
export function loadSettings(
  params: SearchParams,
  path: '/casal/ajustes' | '/casal/categorias' = '/casal/ajustes',
) {
  return loadForUser(path, params, (db, userId, month) => getFinanceSettings(db, userId, month, path === '/casal/categorias'));
}
export function loadRecurring(params: SearchParams) {
  return loadForUser('/casal/despesas/recorrentes', params, getFinanceRecurring);
}
export function loadExpenseEditor(params: SearchParams, id?: string) {
  return loadForUser(
    id ? `/casal/despesas/${encodeURIComponent(id)}/editar` : '/casal/despesas/nova',
    params,
    (db, userId, month) => getExpenseEditor(db, userId, month, id, Boolean(id)),
  );
}
export function loadExpenses(params: SearchParams) {
  return loadForUser('/casal/despesas', params, (db, userId, month) =>
    getExpenseList(db, userId, month, {
      category: params.categoria,
      status: params.status,
      search: params.busca,
      page: params.pagina,
      payer: params.pagador,
      sort: params.ordem,
    }),
  );
}

export function loadFinancialHistory(params: SearchParams) {
  return loadForUser('/casal/evolucao', params, (db, userId, month) =>
    getFinancialHistory(db, userId, month, params.periodo),
  );
}

'use server';

import { redirect } from 'next/navigation';
import { requireHousehold } from '@/features/household/queries';
import { currentMonth } from './month';
import { monthSchema } from './schema';
import { rememberCompetence } from './competence';

const destinations = new Set([
  '/casal',
  '/casal/despesas',
  '/casal/despesas/recorrentes',
  '/casal/rendas',
  '/casal/repasses',
  '/casal/ajustes',
  '/casal/categorias',
  '/casal/evolucao',
]);

export async function selectCompetence(path: string, form: FormData) {
  const { user } = await requireHousehold();
  const destination = destinations.has(path) ? path : '/casal';
  const raw = form.get('month');
  const selected = monthSchema.safeParse(raw === 'current' ? currentMonth() : raw);
  if (selected.success) await rememberCompetence(user.id, selected.data);
  const period = form.get('periodo');
  redirect(
    destination === '/casal/evolucao' && (period === '6' || period === '12')
      ? `${destination}?periodo=${period}`
      : destination,
  );
}

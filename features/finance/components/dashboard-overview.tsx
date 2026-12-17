'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CircleCheck, Clock3, Eye, EyeOff, Wallet } from 'lucide-react';
import { formatMoney } from '@/lib/money';
import { useHydrated } from '@/lib/use-hydrated';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { percentageTenths, type BreakdownItem } from '../dashboard-summary';

type OverviewProps = {
  incomeCents: number;
  expenseCents: number;
  unpaidCents: number;
  incomesComplete: boolean;
  categories: BreakdownItem[];
  shares: BreakdownItem[] | null;
  incomesHref?: string;
  pendingHref?: string;
};

const percent = (tenths: number) =>
  (tenths / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';

export function DashboardOverview({
  incomeCents, expenseCents, unpaidCents, incomesComplete, categories, shares, incomesHref = '/casal/rendas', pendingHref = '/casal/despesas?status=pending',
}: OverviewProps) {
  const hydrated = useHydrated();
  const [hidden, setHidden] = useState(false);
  const [view, setView] = useState<'categories' | 'shares'>('categories');
  const money = (cents: number) => hidden ? '•••••' : formatMoney(cents);
  const paid = expenseCents - unpaidCents;
  const progress = percentageTenths(paid, expenseCents);
  const remaining = incomeCents - expenseCents;
  const rows = view === 'categories' ? categories : shares ?? [];
  return (
    <div className="mb-6 grid min-w-0 gap-4">
      <div className="grid min-w-0 gap-4 min-[900px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card className="min-w-0 overflow-hidden border-transparent! bg-primary! p-5 text-primary-foreground! min-[641px]:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm!"><Wallet size={20} aria-hidden="true" /> Sobra prevista do casal</h2>
            <button type="button" className="grid size-11 shrink-0 place-items-center rounded-lg border border-current/40" aria-label={hidden ? 'Mostrar valores do resumo' : 'Ocultar valores do resumo'} disabled={!hydrated} onClick={() => setHidden((previous) => !previous)}>
              {hidden ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
            </button>
          </div>
          <strong data-testid="dashboard-remaining" className="mt-3 block break-words text-[clamp(1.5rem,4vw,2.5rem)] font-semibold tabular-nums">
            {incomesComplete ? money(remaining) : 'Rendas incompletas'}
          </strong>
          <p className="mt-2 text-xs leading-relaxed">
            {incomesComplete ? 'Renda menos todas as despesas registradas. Não representa saldo bancário.' : 'Cadastrem as duas rendas para calcular a sobra prevista.'}
          </p>
          <dl className="mt-5! grid grid-cols-2 gap-3 border-t border-current/30 pt-4">
            <div className="mt-0! flex! min-w-0 flex-col! items-start gap-1!">
              <dt className="text-xs! text-primary-foreground!">Renda total</dt>
              <dd data-testid="household-income-total" className="mt-1! w-full text-left! [overflow-wrap:anywhere] text-[clamp(0.875rem,3.8vw,1.125rem)]! leading-tight font-semibold tabular-nums">{money(incomeCents)}</dd>
              {!incomesComplete && <Link href={incomesHref} className="mt-1 inline-block text-xs underline!">Cadastrar rendas</Link>}
            </div>
            <div className="mt-0! flex! min-w-0 flex-col! items-start gap-1!">
              <dt className="text-xs! text-primary-foreground!">Despesas totais</dt>
              <dd data-testid="month-total" className="mt-1! w-full text-left! [overflow-wrap:anywhere] text-[clamp(0.875rem,3.8vw,1.125rem)]! leading-tight font-semibold tabular-nums">{money(expenseCents)}</dd>
            </div>
          </dl>
        </Card>
        <Card className="min-w-0 p-5 min-[641px]:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2>Pagamentos do mês</h2>
            <strong className="text-primary tabular-nums">{percent(progress)}</strong>
          </div>
          <div role="progressbar" aria-label="Percentual do valor das despesas pagas" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress / 10} className="mt-5 h-2.5 overflow-hidden rounded-full bg-primary-soft">
            <div className="h-full rounded-full bg-primary" style={{ width: `${progress / 10}%` }} />
          </div>
          <dl className="mt-5! grid grid-cols-2 gap-3">
            <div className="mt-0! flex! min-w-0 flex-col! items-start gap-1!">
              <dt className="flex items-center gap-1.5 text-xs text-muted"><CircleCheck size={16} className="text-success" aria-hidden="true" /> Total pago</dt>
              <dd className="mt-1! w-full text-left! [overflow-wrap:anywhere] text-[clamp(0.875rem,3.8vw,1.125rem)]! leading-tight font-semibold tabular-nums">{money(paid)}</dd>
            </div>
            <div className="mt-0! flex! min-w-0 flex-col! items-start gap-1!">
              <dt className="flex items-center gap-1.5 text-xs text-muted"><Clock3 size={16} className="text-warning" aria-hidden="true" /> A pagar</dt>
              <dd className="mt-1! w-full text-left! [overflow-wrap:anywhere] text-[clamp(0.875rem,3.8vw,1.125rem)]! leading-tight font-semibold tabular-nums">{money(unpaidCents)}</dd>
            </div>
          </dl>
          <Link href={pendingHref} className="text-link mt-5 inline-block">Ver contas a pagar</Link>
        </Card>
      </div>
      <Card className="min-w-0 p-5 min-[641px]:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2>Distribuição das despesas</h2>
          <div role="group" aria-label="Tipo de distribuição" className="flex flex-wrap gap-2">
            <Button disabled={!hydrated} aria-pressed={view === 'categories'} variant={view === 'categories' ? 'primary' : 'secondary'} onClick={() => setView('categories')}>Categorias</Button>
            <Button disabled={!hydrated} aria-pressed={view === 'shares'} variant={view === 'shares' ? 'primary' : 'secondary'} onClick={() => setView('shares')}>Por pessoa</Button>
          </div>
        </div>
        {rows.length ? (
          <ul className="mt-5 grid gap-4">
            {rows.map((row) => {
              const portion = percentageTenths(row.cents, expenseCents);
              return (
                <li key={row.id} className="min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
                    <span className="min-w-0 break-words">{row.label}</span>
                    <span className="font-semibold tabular-nums">{money(row.cents)} <span className="font-normal text-muted">· {percent(portion)}</span></span>
                  </div>
                  <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-primary-soft">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${portion / 10}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted">{view === 'shares' && !shares ? 'Cadastrem as duas rendas para calcular as cotas.' : 'Nenhuma despesa registrada nesta competência.'}</p>
        )}
        <p className="mt-4 text-xs text-muted">{view === 'shares' ? 'Cotas calculadas conforme o combinado do mês, não os pagamentos individuais.' : 'Total por categoria, incluindo contas ainda não pagas.'}</p>
      </Card>
    </div>
  );
}

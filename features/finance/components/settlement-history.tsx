'use client';

import { useState } from 'react';
import { ArrowRight, ArrowLeftRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { formatMoney } from '@/lib/money';
import { useHydrated } from '@/lib/use-hydrated';
import type { SettlementStatus } from '../settlement-summary';

type Item = { id: string; from: string; to: string; amountCents: number; status: SettlementStatus; createdAt: string; confirmedAt: string | null };
const filters = [{value:'all',label:'Todos'},{value:'pending',label:'Pendentes'},{value:'confirmed',label:'Confirmados'},{value:'cancelled',label:'Cancelados'}] as const;
const labels = {pending:'Aguardando confirmação',confirmed:'Recebimento confirmado',cancelled:'Registro cancelado'} as const;
const variants = {pending:'warning',confirmed:'success',cancelled:'neutral'} as const;

export function SettlementHistory({ items }: { items: Item[] }) {
  const hydrated = useHydrated();
  const [filter, setFilter] = useState<'all' | SettlementStatus>('all');
  const visible = items.filter((item) => filter === 'all' || item.status === filter);
  return (
    <Card className="grid min-w-0 gap-4 p-4 sm:p-6">
      <h2>Histórico de repasses</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar histórico de repasses">
        {filters.map(({value,label}) => <Button key={value} disabled={!hydrated} aria-pressed={filter === value} variant={filter === value ? 'primary' : 'secondary'} onClick={() => setFilter(value)}>{label}</Button>)}
      </div>
      {visible.length === 0 ? <EmptyState icon={<ArrowLeftRight size={24} />} title="Nenhum repasse encontrado" description="Não há registros nesta competência para a situação selecionada." /> :
        <ul aria-label="Lista de repasses" className="m-0! grid list-none divide-y divide-border p-0!">
          {visible.map((item) => <li key={item.id} className="flex min-w-0 flex-wrap items-center gap-3 py-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold"><span className="[overflow-wrap:anywhere]">{item.from}</span><ArrowRight size={15} aria-label="para" /><span className="[overflow-wrap:anywhere]">{item.to}</span></div>
              <p className="mt-1 text-xs text-muted">{item.createdAt}</p>
              {item.confirmedAt && <p className="mt-1 text-xs text-muted">Confirmado em {item.confirmedAt}</p>}
            </div>
            <div className="grid min-w-0 justify-items-end gap-1">
              <strong className="[overflow-wrap:anywhere]">{formatMoney(item.amountCents)}</strong>
              <Badge variant={variants[item.status]}>{labels[item.status]}</Badge>
            </div>
          </li>)}
        </ul>}
    </Card>
  );
}

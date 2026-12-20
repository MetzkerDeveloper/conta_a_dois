'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { CalendarDays, Pencil, Plus, Repeat, Search, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Feedback } from '@/components/ui/feedback';
import { FieldLabel, Input, Select } from '@/components/ui/form-controls';
import { formatMoney } from '@/lib/money';
import { useHydrated } from '@/lib/use-hydrated';
import type { MonthlyFinance } from '../service';
import { recurringStatus, shortCompetence, type RecurringStatus } from '../recurring-display';
import { RecurringForm, type Recurring } from './cycle-forms';

type Editor = { creationKey: string; recurring?: Recurring };
const statusLabels = { active: 'Ativa', scheduled: 'Programada', paused: 'Pausada', ended: 'Encerrada' } as const;
const statusVariants = { active: 'success', scheduled: 'info', paused: 'warning', ended: 'neutral' } as const;

function RecurringDialog({ editor, month, categories, onClose, onSaved }: {
  editor: Editor;
  month: string;
  categories: MonthlyFinance['categories'];
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  const close = () => ref.current?.close();
  return (
    <Dialog ref={ref} data-finance-editor aria-labelledby="recurring-dialog-title" onClose={onClose}
      onCancel={(event) => { if (ref.current?.querySelector('form[aria-busy="true"]')) event.preventDefault(); }}>
      <div className="mb-5 flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Repeat size={21} aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <h2 id="recurring-dialog-title">{editor.recurring ? 'Editar recorrência' : 'Nova recorrência'}</h2>
          <p className="mt-1 text-xs text-muted">Defina uma despesa que se repete mensalmente.</p>
        </div>
        <button type="button" aria-label="Fechar recorrência" className="icon-button min-h-11 min-w-11" onClick={() => {
          if (!ref.current?.querySelector('form[aria-busy="true"]')) close();
        }}><X size={20} /></button>
      </div>
      <RecurringForm month={month} categories={categories.filter((category) => category.active || category.id === editor.recurring?.categoryId)}
        creationKey={editor.creationKey} recurring={editor.recurring} onCancel={close} onSaved={(message) => { onSaved(message); close(); }} />
    </Dialog>
  );
}

export function RecurringManager({ month, categories, templates }: {
  month: string;
  categories: MonthlyFinance['categories'];
  templates: Recurring[];
}) {
  const hydrated = useHydrated();
  const [editor, setEditor] = useState<Editor | null>(null);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RecurringStatus | 'all'>('all');
  const categoryName = (id: string) => categories.find((category) => category.id === id)?.name ?? 'Categoria';
  const items = templates.map((item) => ({ ...item, status: recurringStatus(item, month) }));
  const counts = { active: 0, scheduled: 0, paused: 0, ended: 0 };
  let total = 0n;
  for (const item of items) {
    counts[item.status]++;
    if (item.status === 'active') total += BigInt(item.amountCents);
  }
  const query = search.trim().toLocaleLowerCase('pt-BR');
  const visible = items.filter((item) =>
    (filter === 'all' || item.status === filter) &&
    (!query || `${item.description} ${categoryName(item.categoryId)}`.toLocaleLowerCase('pt-BR').includes(query)));
  const openNew = () => {
    setMessage('');
    setEditor({ creationKey: crypto.randomUUID() });
  };
  return (
    <>
    <div className="grid min-w-0 gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="col-span-2 min-w-0 p-4 sm:col-span-1">
          <p className="text-xs text-muted">Valor previsto no mês</p>
          <p className="mt-2 text-xl font-bold tabular-nums [overflow-wrap:anywhere]">{total <= BigInt(Number.MAX_SAFE_INTEGER) ? formatMoney(Number(total)) : 'Valor excede o limite'}</p>
          <p className="mt-1 text-xs text-muted">Somente modelos ativos no período</p>
        </Card>
        <Card className="min-w-0 p-4"><p className="text-xs text-muted">Ativas</p><p className="mt-2 text-2xl font-semibold text-success">{counts.active}</p></Card>
        <Card className="min-w-0 p-4"><p className="text-xs text-muted">Programadas</p><p className="mt-2 text-2xl font-semibold text-primary">{counts.scheduled}</p></Card>
        <Card className="col-span-2 min-w-0 p-4 sm:col-span-1"><p className="text-xs text-muted">Pausadas / encerradas</p><p className="mt-2 text-2xl font-semibold">{counts.paused} / {counts.ended}</p></Card>
      </div>
      <Card className="grid min-w-0 gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0"><h2>Recorrências do casal</h2><p className="mt-1 text-xs text-muted">Gerencie os modelos sem alterar lançamentos anteriores.</p></div>
          <Button variant="primary" className="max-[640px]:w-full" disabled={!hydrated} onClick={openNew}><Plus size={18} /> Nova recorrência</Button>
        </div>
        {message && <Feedback variant="success">{message}</Feedback>}
        <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
          <div className="relative">
            <FieldLabel htmlFor="rec-search" className="sr-only">Buscar recorrência</FieldLabel>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute top-3.5 left-3 text-muted" />
            <Input id="rec-search" type="search" placeholder="Buscar por nome ou categoria" value={search} onChange={(event) => setSearch(event.target.value)} className="pl-10!" />
          </div>
          <div>
            <FieldLabel htmlFor="rec-status" className="sr-only">Situação da recorrência</FieldLabel>
            <Select id="rec-status" value={filter} onChange={(event) => setFilter(event.target.value as RecurringStatus | 'all')}>
              <option value="all">Todas as situações</option>
              <option value="active">Ativas</option><option value="scheduled">Programadas</option><option value="paused">Pausadas</option><option value="ended">Encerradas</option>
            </Select>
          </div>
        </div>
        <p className="text-xs text-muted">{visible.length} de {templates.length} recorrências</p>
        {visible.length === 0 ? <EmptyState icon={<Repeat size={28} />} title={templates.length ? 'Nenhuma recorrência encontrada' : 'Nenhuma recorrência cadastrada'} description={templates.length ? 'Tente outra busca ou situação.' : 'Cadastre aluguel, internet e outras contas mensais para facilitar os lançamentos.'}>
          {templates.length ? <Button onClick={() => { setSearch(''); setFilter('all'); }}>Limpar filtros</Button> : <Button variant="primary" disabled={!hydrated} onClick={openNew}>Cadastrar primeira recorrência</Button>}
        </EmptyState> : <ul className="m-0! grid list-none gap-3 p-0!" aria-label="Lista de recorrências">
          {visible.map((item) => <li key={item.id} className="grid min-w-0 gap-3 rounded-xl border border-border p-4" data-testid="recurring-row">
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><Repeat size={19} aria-hidden="true" /></span>
                <div className="min-w-0"><strong className="block [overflow-wrap:anywhere]">{item.description}</strong><p className="mt-1 text-xs text-muted [overflow-wrap:anywhere]">{categoryName(item.categoryId)}</p></div>
              </div>
              <Badge variant={statusVariants[item.status]}>{statusLabels[item.status]}</Badge>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
              <div className="min-w-0"><strong className="block text-lg tabular-nums [overflow-wrap:anywhere]">{formatMoney(item.amountCents)}</strong><span className="text-xs text-muted">por mês · vence dia {item.dayOfMonth}</span></div>
              <Button disabled={!hydrated} aria-label={`Editar ${item.description}`} onClick={() => { setMessage(''); setEditor({ creationKey: item.id, recurring: item }); }}><Pencil size={15} /> Editar</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted"><CalendarDays size={15} aria-hidden="true" /><span>Desde {shortCompetence(item.startMonth)} · {item.endMonth ? `Até ${shortCompetence(item.endMonth)}` : 'Sem término'}</span></div>
          </li>)}
        </ul>}
      </Card>
    </div>
    {editor && <RecurringDialog editor={editor} month={month} categories={categories} onClose={() => setEditor(null)} onSaved={(value) => { setMessage(value); setSearch(''); setFilter('all'); }} />}
    </>
  );
}

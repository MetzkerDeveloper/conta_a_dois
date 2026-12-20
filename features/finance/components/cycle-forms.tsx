'use client';

import { useActionState, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { FieldHint, FieldLabel, Input, Select } from '@/components/ui/form-controls';
import { MoneyInput } from './money-input';
import { Feedback } from '@/components/ui/feedback';
import {
  generateRecurringAction,
  monthAction,
  saveRecurringAction,
} from '../cycle-actions';
import { inputMoney } from '../month';
import type { getRecurring, MonthlyFinance } from '../service';

export function RecurringGenerator({ month }: { month: string }) {
  const [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    void generateRecurringAction(month)
      .then((state) => {
        if (active) setMessage(state.error ?? state.message ?? '');
      })
      .catch(() => {
        if (active)
          setMessage('Atualize a página para gerar as contas recorrentes.');
      });
    return () => {
      active = false;
    };
  }, [month]);
  return message ? (
    <p role="status" className="notice">
      {message}
    </p>
  ) : null;
}

export type Recurring = Awaited<ReturnType<typeof getRecurring>>[number];
export function RecurringForm({
  month,
  categories,
  creationKey,
  recurring,
  onSaved,
  onCancel,
}: {
  month: string;
  categories: MonthlyFinance['categories'];
  creationKey: string;
  recurring?: Recurring;
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const [state, action, pending] = useActionState(async (previous: { error?: string; message?: string }, form: FormData) => {
    const result = await saveRecurringAction(previous, form);
    if (result.message) onSaved(result.message);
    return result;
  }, {});
  const [firstMonth, setFirstMonth] = useState(recurring?.startMonth.slice(0, 7) ?? month);
  const [endMode, setEndMode] = useState(recurring?.endMonth ? 'limited' : 'unlimited');
  const [endMonth, setEndMonth] = useState(recurring?.endMonth?.slice(0, 7) ?? '');
  return (
    <form action={action} aria-busy={pending} className="grid gap-5">
      <input type="hidden" name="id" value={recurring?.id ?? ''} />
      <input type="hidden" name="version" value={recurring?.version ?? 0} />
      <input type="hidden" name="creationKey" value={recurring?.creationKey ?? creationKey} />
      <fieldset disabled={pending} className="grid min-w-0 gap-4 border-0 p-0">
        <legend className="mb-3 text-sm font-semibold">Dados da despesa</legend>
        <div>
          <FieldLabel htmlFor="rec-description">Descrição</FieldLabel>
          <Input id="rec-description" name="description" defaultValue={recurring?.description} placeholder="Ex.: Internet, aluguel, assinatura" minLength={2} maxLength={120} required autoFocus />
        </div>
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="rec-amount">Valor mensal (R$)</FieldLabel>
            <MoneyInput id="rec-amount" name="amount" defaultValue={recurring ? inputMoney(recurring.amountCents) : ''} placeholder="0,00" required />
          </div>
          <div>
            <FieldLabel htmlFor="rec-day">Dia de vencimento</FieldLabel>
            <Input id="rec-day" name="dayOfMonth" type="number" min={1} max={31} defaultValue={recurring?.dayOfMonth ?? 5} required />
          </div>
        </div>
        <div>
          <FieldLabel htmlFor="rec-category">Categoria</FieldLabel>
          <Select id="rec-category" name="categoryId" defaultValue={recurring?.categoryId ?? categories.find((item) => item.name === 'Outros')?.id ?? categories[0]?.id ?? ''} required>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}{!item.active ? ' (arquivada)' : ''}</option>)}
          </Select>
        </div>
      </fieldset>
      <fieldset disabled={pending} className="grid min-w-0 gap-4 border-0 border-t border-border p-0 pt-4">
        <legend className="mb-3 text-sm font-semibold">Período da recorrência</legend>
        <div>
          <FieldLabel htmlFor="rec-start">Primeira competência</FieldLabel>
          <Input id="rec-start" name="startMonth" type="month" min="2000-01" max="2199-12" value={firstMonth} onChange={(event) => setFirstMonth(event.target.value)} readOnly={!!recurring} required />
          {recurring && <FieldHint>A competência inicial não pode ser alterada.</FieldHint>}
        </div>
        <div>
          <FieldLabel htmlFor="rec-end-mode">Duração</FieldLabel>
          <Select id="rec-end-mode" value={endMode} onChange={(event) => setEndMode(event.target.value)}>
            <option value="unlimited">Sem data de término</option>
            <option value="limited">Até um mês específico</option>
          </Select>
        </div>
        {endMode === 'limited' && <div>
          <FieldLabel htmlFor="rec-end">Última competência</FieldLabel>
          <Input id="rec-end" name="endMonth" type="month" min={firstMonth || '2000-01'} max="2199-12" value={endMonth} onChange={(event) => setEndMonth(event.target.value)} required />
          <FieldHint>A despesa também será gerada no mês final.</FieldHint>
        </div>}
        <label className="consent-label mt-0! rounded-xl border border-border p-3">
          <input name="active" type="checkbox" defaultChecked={recurring?.active ?? true} />
          <span><strong className="block text-sm">Recorrência ativa</strong><span className="block text-xs text-muted">Desmarque para pausar os próximos lançamentos.</span></span>
        </label>
      </fieldset>
      <FieldHint>As contas são geradas ao abrir cada competência, sempre a pagar. Em meses curtos, vence no último dia válido. Alterações não modificam contas já geradas.</FieldHint>
      {state.error && <Feedback variant="error">{state.error}</Feedback>}
      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4 max-[640px]:flex-col-reverse">
        <Button disabled={pending} onClick={onCancel}>Cancelar</Button>
        <Button variant="primary" type="submit" disabled={pending || categories.length === 0}>{pending ? 'Salvando…' : recurring ? 'Salvar recorrência' : 'Criar recorrência'}</Button>
      </div>
    </form>
  );
}

export function MonthForm({
  month,
  fingerprint,
  closedAt,
}: {
  month: string;
  fingerprint: string;
  closedAt: string | null;
}) {
  const [state, action, pending] = useActionState(monthAction, {});
  return (
    <form action={action}>
      <input
        type="hidden"
        name="action"
        value={closedAt ? 'reopen' : 'close'}
      />
      <input type="hidden" name="month" value={month} />
      <input type="hidden" name="fingerprint" value={fingerprint} />
      <input type="hidden" name="closedAt" value={closedAt ?? ''} />
      <p className="muted">
        {closedAt
          ? 'Reabrir libera correções nas rendas, despesas e repasses. A regra da competência é mantida.'
          : 'Para fechar, cadastrem as duas rendas, paguem as contas e concluam os repasses. O fechamento congela os números do período.'}
      </p>
      <label className="consent-label">
        <input type="checkbox" name="acknowledged" required />
        <span>
          {closedAt
            ? 'Quero reabrir este mês para correções.'
            : 'Conferi os lançamentos e quero fechar este mês.'}
        </span>
      </label>
      {state.error && (
        <p role="alert" className="field-error">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="notice">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="button secondary">
        {pending ? 'Salvando…' : closedAt ? 'Reabrir mês' : 'Fechar mês'}
      </button>
    </form>
  );
}

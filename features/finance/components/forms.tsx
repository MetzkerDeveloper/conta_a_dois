'use client';

import Link from 'next/link';
import { Feedback as UiFeedback } from '@/components/ui/feedback';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Select, Textarea, FieldLabel, FieldHint } from '@/components/ui/form-controls';
import { MoneyInput } from './money-input';
import type { FinanceState } from '../actions';
import { useActionState, useRef } from 'react';
import { Trash2, X } from 'lucide-react';
import {
  createExpenseAction,
  deleteExpenseAction,
  saveIncomeAction,
  saveRuleAction,
  updateExpenseAction,
} from '../actions';
import { inputMoney, monthLabel } from '../month';
import type { MonthlyFinance } from '../service';
import { formatMoney } from '@/lib/money';
import { useHydrated } from '@/lib/use-hydrated';
import { ExtraIncomeFields } from './extra-income-fields';

type Member = MonthlyFinance['members'][number];
type Expense = MonthlyFinance['expenses'][number];
function fieldProps(state: FinanceState, name: string, id: string, hint?: string) {
  const invalid = Boolean(state.fields?.[name]);
  return { 'aria-invalid': invalid || undefined, 'aria-describedby': [hint, invalid ? `${id}-error` : undefined].filter(Boolean).join(' ') || undefined };
}
function FieldError({ state, name, id }: { state: FinanceState; name: string; id: string }) {
  return state.fields?.[name] ? <p id={`${id}-error`} className="mt-1 text-xs text-danger" role="alert">{state.fields[name]}</p> : null;
}
function Feedback({ state }: { state: { error?: string; message?: string } }) {
  return (
    <>
      {state.error && (
        <UiFeedback variant="error">{state.error}</UiFeedback>
      )}
      {state.message && (
        <UiFeedback variant="success">{state.message}</UiFeedback>
      )}
    </>
  );
}

export function IncomeForm({
  month,
  income,
  closed,
}: {
  month: string;
  income?: MonthlyFinance['incomes'][number];
  closed: boolean;
}) {
  const hydrated = useHydrated();
  const [state, action, pending] = useActionState(saveIncomeAction, {});
  return (
    <form action={action} className="income-form grid gap-4" aria-busy={pending}>
      <input type="hidden" name="month" value={month} />
      <input type="hidden" name="version" value={income?.version ?? 0} />
      <input
        type="hidden"
        name="expectedAmount"
        value={income?.amountCents ?? ''}
      />
      <div>
      <FieldLabel htmlFor="income-amount">Sua renda líquida (R$)</FieldLabel>
      <MoneyInput
        id="income-amount"
        {...fieldProps(state, "amount", "income-amount", "income-hint")}
        name="amount"
        inputMode="decimal"
        maxLength={30}
        defaultValue={
          income ? inputMoney(income.amountCents - income.extraCents) : ''
        }
        placeholder="0,00"
        required
        disabled={closed}
      />
      <FieldError state={state} name="amount" id="income-amount" />
      <FieldHint id="income-hint">
        Use o valor depois dos descontos. Se não houve renda, informe 0,00. Só
        você pode alterar sua renda.
      </FieldHint>
      </div>
      <ExtraIncomeFields
        entries={income?.extraEntries ?? []}
        month={month}
        disabled={closed || pending}
        errors={state.fields}
      />
      <label className="flex! items-start gap-2 text-sm!">
        <input type="checkbox" name="applyFuture" disabled={closed} className="mt-1 size-4! shrink-0" /> Usar a
        renda líquida também nos próximos meses
      </label>
      <p className="form-note muted">
        A primeira renda é reaproveitada automaticamente. Nas edições, deixe
        desmarcado para alterar somente este mês. Meses já iniciados mantêm os
        valores registrados.
      </p>
      <Feedback state={state} />
      <Button
        variant="primary"
        type="submit"
        disabled={!hydrated || pending || closed}
      >
        {pending ? 'Salvando…' : 'Salvar minha renda'}
      </Button>
    </form>
  );
}

export function ExpenseForm({
  month,
  members,
  categories,
  expense,
  creationKey,
  designatedPayerId,
}: {
  month: string;
  members: Member[];
  categories: MonthlyFinance['categories'];
  expense?: Expense;
  creationKey?: string;
  designatedPayerId: string | null;
}) {
  const hydrated = useHydrated();
  const [state, action, pending] = useActionState(
    expense ? updateExpenseAction : createExpenseAction,
    {},
  );
  return (
    <form action={action} className="real-expense-form grid gap-4" aria-busy={pending}>
      <input type="hidden" name="month" value={month} />
      {expense ? (
        <>
          <input type="hidden" name="id" value={expense.id} />
          <input type="hidden" name="version" value={expense.version} />
        </>
      ) : (
        <input type="hidden" name="creationKey" value={creationKey} />
      )}
      <div>
      <FieldLabel htmlFor="expense-description">Descrição</FieldLabel>
      <Input
        id="expense-description"
        {...fieldProps(state, "description", "expense-description")}
        name="description"
        defaultValue={expense?.description}
        minLength={2}
        maxLength={120}
        placeholder="Ex.: compras da semana"
        required
      />
      <FieldError state={state} name="description" id="expense-description" />
      </div>
      <div className="grid min-w-0 gap-4 min-[641px]:grid-cols-2">
        <div>
          <FieldLabel htmlFor="expense-amount">Valor (R$)</FieldLabel>
      <MoneyInput
            id="expense-amount"
        {...fieldProps(state, "amount", "expense-amount")}
            name="amount"
            inputMode="decimal"
            maxLength={30}
            defaultValue={expense ? inputMoney(expense.amountCents) : ''}
            placeholder="0,00"
            required
          />
      <FieldError state={state} name="amount" id="expense-amount" />
        </div>
        <div>
          <FieldLabel htmlFor="expense-due">Vencimento</FieldLabel>
      <Input
            id="expense-due"
        {...fieldProps(state, "dueDate", "expense-due")}
            name="dueDate"
            type="date"
            min="2000-01-01"
            max="2199-12-31"
            defaultValue={expense?.dueDate ?? `${month}-25`}
            required
          />
      <FieldError state={state} name="dueDate" id="expense-due" />
        </div>
      </div>
      <div>
      <FieldLabel htmlFor="expense-category">Categoria</FieldLabel>
      <Select
        id="expense-category"
        {...fieldProps(state, "categoryId", "expense-category")}
        name="categoryId"
        defaultValue={
          expense?.categoryId ??
          categories.find((category) => category.name === 'Outros')?.id
        }
        required
      >
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
            {!category.active ? ' (arquivada)' : ''}
          </option>
        ))}
      </Select>
      <FieldError state={state} name="categoryId" id="expense-category" />
      </div>
      <div>
      <FieldLabel htmlFor="expense-payer">Quem pagou?</FieldLabel>
      <Select
        id="expense-payer"
        {...fieldProps(state, "paidByUserId", "expense-payer")}
        name="paidByUserId"
        defaultValue={
          expense ? (expense.paidByUserId ?? '') : (designatedPayerId ?? '')
        }
      >
        <option value="">Ainda não foi paga</option>
        {members.map((member) => (
          <option value={member.userId} key={member.userId}>
            {member.displayName}
          </option>
        ))}
      </Select>
      <FieldError state={state} name="paidByUserId" id="expense-payer" />
      {!expense && designatedPayerId && (
        <p className="form-note muted">
          O pagador responsável foi selecionado. Se a conta ainda não foi paga,
          mude para “Ainda não foi paga”.
        </p>
      )}
      </div>
      <div>
      <FieldLabel htmlFor="expense-notes">Observações (opcional)</FieldLabel>
      <Textarea
        id="expense-notes"
        {...fieldProps(state, "notes", "expense-notes")}
        name="notes"
        defaultValue={expense?.notes ?? ''}
        maxLength={1000}
        rows={3} />
      <FieldError state={state} name="notes" id="expense-notes" />
      </div>
      <p className="form-note muted">
        Esta despesa entra na competência de {monthLabel(month)}, mesmo que o
        vencimento seja em outro mês.
      </p>
      <Feedback state={state} />
      <div className="flex flex-wrap items-center justify-end gap-3 max-[640px]:flex-col-reverse max-[640px]:items-stretch">
        <Link
          href="/casal/despesas"
          className="button secondary"
        >
          Cancelar
        </Link>
        <Button
          type="submit"
          variant="primary"
          disabled={!hydrated || pending || categories.length === 0}
        >
          {pending
            ? 'Salvando…'
            : expense
              ? 'Salvar alterações'
              : 'Salvar despesa'}
        </Button>
      </div>
    </form>
  );
}

export function DeleteExpense({
  expense,
  month,
}: {
  expense: Expense;
  month: string;
}) {
  const hydrated = useHydrated();
  const ref = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(deleteExpenseAction, {});
  return (
    <>
      <button
        className="icon-button delete-button"
        type="button"
        aria-label={`Excluir ${expense.description}`}
        disabled={!hydrated}
        onClick={() => ref.current?.showModal()}
      >
        <Trash2 size={16} />
      </button>
      <Dialog
        ref={ref}
        onCancel={(event) => { if (pending) event.preventDefault(); }}
        aria-labelledby={`delete-title-${expense.id}`}
      >
        <div className="section-heading">
          <h2 id={`delete-title-${expense.id}`}>Excluir esta despesa?</h2>
          <button
            className="icon-button"
            type="button"
            aria-label="Cancelar exclusão"
            disabled={pending}
            onClick={() => ref.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <p>
          {expense.description} · {formatMoney(expense.amountCents)}
        </p>
        <p className="form-note muted">
          Ela será removida do mês e o painel será recalculado. Esta ação não
          pode ser desfeita.
        </p>
        <form action={action}>
          <input type="hidden" name="id" value={expense.id} />
          <input type="hidden" name="month" value={month} />
          <input type="hidden" name="version" value={expense.version} />
          <Feedback state={state} />
          <button className="button danger" type="submit" disabled={pending}>
            {pending ? 'Excluindo…' : 'Confirmar exclusão'}
          </button>
        </form>
      </Dialog>
    </>
  );
}

export function RuleForm({
  household,
  members,
}: {
  household: MonthlyFinance['household'];
  members: Member[];
}) {
  const [state, action, pending] = useActionState(saveRuleAction, {});
  return (
    <form action={action}>
      <label htmlFor="rule-mode">Como dividir as despesas?</label>
      <select
        id="rule-mode"
        name="splitMode"
        defaultValue={household.splitMode}
      >
        <option value="fixed">Percentual fixo</option>
        <option value="equal">Igualmente · 50/50</option>
        <option value="proportional">Proporcional às rendas</option>
      </select>
      <label htmlFor="rule-share">Percentual de quem tem a maior renda</label>
      <input
        id="rule-share"
        name="sharePercent"
        inputMode="decimal"
        defaultValue={inputMoney(household.higherShareBps)}
        required
      />
      <p className="form-note muted">
        De 0 a 100. Ex.: 70 ou 70,50. Usado apenas na divisão por percentual
        fixo.
      </p>
      <label htmlFor="rule-tiebreak">Se as rendas forem iguais</label>
      <select
        id="rule-tiebreak"
        name="tiebreakUserId"
        defaultValue={household.tiebreakUserId ?? ''}
      >
        <option value="">Dividir 50/50</option>
        {members.map((member) => (
          <option key={member.userId} value={member.userId}>
            Aplicar o percentual a {member.displayName}
          </option>
        ))}
      </select>
      <label htmlFor="rule-payer">Pagador responsável</label>
      <select
        id="rule-payer"
        name="designatedPayerId"
        defaultValue={household.designatedPayerId ?? ''}
      >
        <option value="">Escolher em cada despesa</option>
        {members.map((member) => (
          <option key={member.userId} value={member.userId}>
            {member.displayName}
          </option>
        ))}
      </select>
      <label htmlFor="rule-day">Dia de repasse</label>
      <input
        id="rule-day"
        name="transferDay"
        type="number"
        min={1}
        max={31}
        defaultValue={household.transferDay}
        required
      />
      <p className="form-note muted">
        A regra é guardada quando vocês registram a primeira renda ou despesa de
        cada mês. Alterações aqui valem para competências que ainda não têm
        lançamentos. Os meses já iniciados mantêm seu combinado.
      </p>
      <Feedback state={state} />
      <Button variant="primary" type="submit" disabled={pending}>
        {pending ? 'Salvando…' : 'Salvar combinado'}
      </Button>
    </form>
  );
}

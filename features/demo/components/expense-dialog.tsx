'use client';

import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input, Select, FieldLabel } from '@/components/ui/form-controls';
import { MoneyInput } from '@/features/finance/components/money-input';
import { Dialog } from '@/components/ui/dialog';
import { useHydrated } from '@/lib/use-hydrated';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react';
import type { z } from 'zod';
import { expenseSchema } from '../schema';
import { useDemo } from './demo-provider';

export function ExpenseDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const hydrated = useHydrated();
  const { addExpense, categoryItems } = useDemo();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<
    z.input<typeof expenseSchema>,
    unknown,
    z.output<typeof expenseSchema>
  >({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: '',
      amount: '',
      dueDate: '2026-11-20',
      category: '',
      paidByUserId: 'ana',
    },
  });
  return (
    <>
      <Button
        variant="primary" className="shrink-0"
        type="button"
        disabled={!hydrated}
        onClick={() => { reset({description:'',amount:'',dueDate:'2026-11-20',category:categoryItems.find(item=>item.active && item.name==='Outros')?.name ?? categoryItems.find(item=>item.active)?.name ?? '',paidByUserId:'ana'}); ref.current?.showModal(); }}
      >
        <Plus size={18} />
        <span>Nova despesa</span>
      </Button>
      <Dialog
        ref={ref}
        aria-labelledby="expense-title"
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">Demonstração</p>
            <h2 id="expense-title">Nova despesa</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Fechar formulário"
            onClick={() => ref.current?.close()}
          >
            <X size={20} />
          </button>
        </div>
        <form
          noValidate
          onSubmit={(event) => {
            void handleSubmit((data) => {
              if (!categoryItems.some(item=>item.active && item.name===data.category)) return;
              addExpense({
                description: data.description,
                amountCents: data.amount,
                dueDate: data.dueDate,
                category: data.category,
                paidByUserId:
                  data.paidByUserId === 'pending' ? null : data.paidByUserId,
              });
              reset();
              ref.current?.close();
            })(event);
          }}
        >
          <FieldLabel htmlFor="description">Descrição</FieldLabel>
          <Input
            id="description"
            autoFocus
            {...register('description')}
            aria-invalid={!!errors.description}
            aria-describedby={
              errors.description ? 'description-error' : undefined
            }
            placeholder="Ex.: compras da semana"
          />
          {errors.description && (
            <p id="description-error" className="field-error">
              {errors.description.message}
            </p>
          )}
          <div className="form-grid">
            <div>
              <FieldLabel htmlFor="amount">Valor (R$)</FieldLabel>
              <MoneyInput
                id="amount"
                inputMode="decimal"
                {...register('amount')}
                aria-invalid={!!errors.amount}
                aria-describedby={errors.amount ? 'amount-error' : undefined}
                placeholder="0,00"
              />
              {errors.amount && (
                <p id="amount-error" className="field-error">
                  {errors.amount.message}
                </p>
              )}
            </div>
            <div>
              <FieldLabel htmlFor="dueDate">Vencimento</FieldLabel>
              <Input
                id="dueDate"
                type="date"
                min="2026-11-01"
                max="2026-11-30"
                {...register('dueDate')}
                aria-invalid={!!errors.dueDate}
                aria-describedby={errors.dueDate ? 'date-error' : undefined}
              />
              {errors.dueDate && (
                <p id="date-error" className="field-error">
                  {errors.dueDate.message}
                </p>
              )}
            </div>
          </div>
          <FieldLabel htmlFor="category">Categoria</FieldLabel>
          <Select id="category" {...register('category')}>
            <option value="">Selecione</option>
            {categoryItems.filter(item=>item.active).map(item => <option key={item.name}>{item.name}</option>)}
          </Select>
          <FieldLabel htmlFor="payer">Quem pagou?</FieldLabel>
          <Select id="payer" {...register('paidByUserId')}>
            <option value="ana">Ana</option>
            <option value="bruno">Bruno</option>
            <option value="pending">Ainda não foi paga</option>
          </Select>
          <p className="muted form-note">
            Os dados desta demonstração são apagados ao recarregar a página.
          </p>
          <Button variant="primary" className="mt-3 w-full" type="submit">
            Adicionar despesa
          </Button>
        </form>
      </Dialog>
    </>
  );
}

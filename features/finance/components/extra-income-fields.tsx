'use client';

import { useFieldArray, useForm } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import type { ExtraIncomeEntry } from '@/db/schema';
import { inputMoney, monthLabel } from '../month';
import { Input, FieldLabel, FieldHint } from '@/components/ui/form-controls';
import { MoneyInput } from './money-input';
import { Button } from '@/components/ui/button';
import { useHydrated } from '@/lib/use-hydrated';

type ExtraFields = {
  entries: { id: string; description: string; amount: string }[];
};

export function ExtraIncomeFields({
  entries,
  month,
  disabled,
  errors,
}: {
  entries: ExtraIncomeEntry[];
  month: string;
  disabled: boolean;
  errors?: Record<string, string>;
}) {
  const hydrated = useHydrated();
  const { control, register } = useForm<ExtraFields>({
    defaultValues: {
      entries: entries.map((entry) => ({
        id: entry.id,
        description: entry.description,
        amount: inputMoney(entry.amountCents),
      })),
    },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'entries',
    keyName: 'fieldKey',
  });
  return (
    <section aria-labelledby="extra-incomes-heading">
      <h3 id="extra-incomes-heading">Rendas extras do mês</h3>
      <p className="form-note muted">
        Adicione cada recebimento de {monthLabel(month)} separadamente. Os
        extras não se repetem nos próximos meses.
      </p>
      <div className="my-3 grid gap-3">
        {fields.map((field, index) => (
          <fieldset
            className="grid min-w-0 gap-2 rounded-xl border border-border p-3"
            key={field.fieldKey}
            disabled={disabled}
          >
            <legend className="px-1.5 font-semibold">Renda extra {index + 1}</legend>
            <input type="hidden" {...register(`entries.${index}.id`)} />
            <FieldLabel htmlFor={`extra-description-${field.id}`}>
              Descrição (opcional)
            </FieldLabel>
            <Input
              id={`extra-description-${field.id}`}
              maxLength={120}
              placeholder="Ex.: trabalho avulso, bônus"
              {...register(`entries.${index}.description`)}
            />
            <FieldLabel htmlFor={`extra-amount-${field.id}`}>
              Valor da renda extra {index + 1} (R$)
            </FieldLabel>
            <MoneyInput
              aria-invalid={Boolean(errors?.[`extraEntries.${index}.amount`]) || undefined}
              aria-describedby={errors?.[`extraEntries.${index}.amount`] ? `extra-error-${field.id}` : undefined}
              id={`extra-amount-${field.id}`}
              inputMode="decimal"
              maxLength={30}
              placeholder="0,00"
              required
              {...register(`entries.${index}.amount`)}
            />
            {errors?.[`extraEntries.${index}.amount`] && <FieldHint id={`extra-error-${field.id}`} className="text-danger!" role="alert">{errors[`extraEntries.${index}.amount`]}</FieldHint>}
            <Button
              disabled={!hydrated || disabled}
              type="button"
              onClick={() => remove(index)}
              aria-label={`Remover renda extra ${index + 1}`}
            >
              <Trash2 size={16} /> Remover
            </Button>
          </fieldset>
        ))}
      </div>
      {fields.length === 0 && (
        <p className="form-note muted">
          Nenhuma renda extra cadastrada neste mês.
        </p>
      )}
      <Button
        type="button"
        disabled={!hydrated || disabled || fields.length >= 50}
        onClick={() =>
          append({ id: crypto.randomUUID(), description: '', amount: '' })
        }
      >
        <Plus size={16} /> Adicionar renda extra
      </Button>
      {fields.length >= 50 && (
        <p className="form-note muted">Limite de 50 rendas extras neste mês.</p>
      )}
    </section>
  );
}

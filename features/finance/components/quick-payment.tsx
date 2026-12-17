'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Feedback } from '@/components/ui/feedback';
import { CircleCheck } from 'lucide-react';
import { payExpenseAction } from '../actions';
import { useHydrated } from '@/lib/use-hydrated';

type Member = { userId: string; displayName: string };
export function QuickPayment({
  expense,
  month,
  members,
  userId,
}: {
  expense: {
    id: string;
    description: string;
    version: number;
    paidByUserId: string | null;
  };
  month: string;
  members: Member[];
  userId: string;
}) {
  const hydrated = useHydrated();
  const [expanded, setExpanded] = useState(false);
  const [state, action, pending] = useActionState(payExpenseAction, {});
  const payerRef = useRef<HTMLSelectElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (expanded) payerRef.current?.focus();
    else if (restoreFocus.current) {
      triggerRef.current?.focus();
      restoreFocus.current = false;
    }
  }, [expanded]);
  if (expense.paidByUserId)
    return state.message ? (
      <p className="quick-payment-feedback text-xs text-success" role="status">
        {state.message}
      </p>
    ) : null;
  return (
    <div className="quick-payment">
      {!expanded ? (
        <Button
          variant="secondary"
          className="py-[7px]"
          type="button"
          ref={triggerRef}
          aria-expanded={expanded}
          disabled={!hydrated}
          onClick={() => setExpanded(true)}
        >
          <CircleCheck size={16} /> Marcar como paga
        </Button>
      ) : (
        <form
          action={action}
          className="quick-payment-form flex flex-wrap items-center gap-2.5 border-t border-border pt-2.5"
          aria-label={`Pagamento de ${expense.description}`}
          aria-busy={pending}
        >
          <input type="hidden" name="id" value={expense.id} />
          <input type="hidden" name="month" value={month} />
          <input type="hidden" name="version" value={expense.version} />
          <label className="m-0 text-xs max-[640px]:basis-full" htmlFor={`payer-${expense.id}`}>Quem pagou?</label>
          <select
            ref={payerRef}
            id={`payer-${expense.id}`}
            name="paidByUserId"
            className="w-auto min-w-[110px] flex-1 max-[640px]:basis-full"
            defaultValue={userId}
            disabled={pending}
            required
          >
            {members.map((member) => (
              <option key={member.userId} value={member.userId}>
                {member.displayName}
                {member.userId === userId ? ' (você)' : ''}
              </option>
            ))}
          </select>
          <Button variant="primary" type="submit" disabled={pending}>
            {pending ? 'Confirmando…' : 'Confirmar pagamento'}
          </Button>
          <Button
            variant="secondary"
            type="button"
            disabled={pending}
            onClick={() => {
              restoreFocus.current = true;
              setExpanded(false);
            }}
          >
            Cancelar
          </Button>
          {state.error && (
            <Feedback variant="error" className="basis-full">
              {state.error}
            </Feedback>
          )}
        </form>
      )}
    </div>
  );
}

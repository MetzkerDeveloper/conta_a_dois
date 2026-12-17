'use client';

import { useActionState, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Feedback } from '@/components/ui/feedback';
import { FieldLabel, FieldHint } from '@/components/ui/form-controls';
import { useHydrated } from '@/lib/use-hydrated';
import { formatMoney, parseMoney } from '@/lib/money';
import { settlementAction } from '../settlement-actions';
import { inputMoney } from '../month';
import { MoneyInput } from './money-input';

function Result({ state }: { state: { error?: string; message?: string } }) {
  return <>{state.error && <Feedback variant="error">{state.error}</Feedback>}{state.message && <Feedback variant="success">{state.message}</Feedback>}</>;
}

export function SettlementForm({ month, amountCents, creationKey }: {
  month: string; amountCents: number; creationKey: string;
}) {
  const hydrated = useHydrated();
  const ref = useRef<HTMLDialogElement>(null);
  const [amount, setAmount] = useState(inputMoney(amountCents));
  const [state, action, pending] = useActionState(settlementAction, {});
  let cents: number | null = null;
  try { cents = parseMoney(amount); } catch { /* preserve invalid input */ }
  const valid = cents !== null && cents > 0 && cents <= amountCents;
  return (
    <div className="grid gap-3">
      <div>
        <FieldLabel htmlFor="transfer-amount">Valor que você já enviou (R$)</FieldLabel>
        <MoneyInput id="transfer-amount" value={amount} onChange={(event) => setAmount(event.target.value)} onBlur={(event) => setAmount(event.currentTarget.value)} disabled={!hydrated || pending} aria-invalid={!valid || undefined} aria-describedby="transfer-hint" />
        <FieldHint id="transfer-hint">Você pode registrar um valor parcial, até {formatMoney(amountCents)}. Registre somente dinheiro já enviado pelo banco.</FieldHint>
      </div>
      <Button variant="primary" disabled={!hydrated || pending || !valid} onClick={() => ref.current?.showModal()}>Registrar envio realizado</Button>
      <Dialog ref={ref} aria-labelledby="register-transfer-title" onCancel={(event) => { if (pending) event.preventDefault(); }}>
        <h2 id="register-transfer-title">Confirmar registro de envio</h2>
        <p className="my-3 text-xl font-semibold">{valid && cents !== null ? formatMoney(cents) : 'Valor inválido'}</p>
        <p className="mb-4 text-sm text-muted">Este registro não transfere dinheiro. O saldo será atualizado somente após a confirmação do destinatário.</p>
        <form action={action} aria-busy={pending} className="grid gap-3">
          <input type="hidden" name="action" value="create" />
          <input type="hidden" name="month" value={month} />
          <input type="hidden" name="creationKey" value={creationKey} />
          <input type="hidden" name="amount" value={amount} />
          <Result state={state} />
          <div className="flex flex-wrap justify-end gap-2 max-[640px]:flex-col-reverse">
            <Button disabled={pending} onClick={() => ref.current?.close()}>Voltar</Button>
            <Button variant="primary" type="submit" disabled={pending || !valid}>{pending ? 'Registrando…' : 'Confirmar envio registrado'}</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

export function SettlementTransition({ month, id, canConfirm, amountCents }: {
  month: string; id: string; canConfirm: boolean; amountCents: number;
}) {
  const hydrated = useHydrated();
  const ref = useRef<HTMLDialogElement>(null);
  const [choice, setChoice] = useState<'confirm' | 'cancel'>('confirm');
  const [state, action, pending] = useActionState(settlementAction, {});
  const cancelLabel = canConfirm ? 'Recusar registro' : 'Cancelar registro';
  function open(value: 'confirm' | 'cancel') {
    setChoice(value);
    ref.current?.showModal();
  }
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2 max-[640px]:flex-col">
        {canConfirm && <Button variant="primary" disabled={!hydrated || pending} onClick={() => open('confirm')}>Confirmar recebimento</Button>}
        <Button disabled={!hydrated || pending} onClick={() => open('cancel')}>{cancelLabel}</Button>
      </div>
      <Dialog ref={ref} aria-labelledby={`settlement-title-${id}`} onCancel={(event) => { if (pending) event.preventDefault(); }}>
        <h2 id={`settlement-title-${id}`}>{choice === 'confirm' ? 'Você recebeu este valor?' : cancelLabel + '?'}</h2>
        <p className="my-3 text-xl font-semibold">{formatMoney(amountCents)}</p>
        <p className="mb-4 text-sm text-muted">{choice === 'confirm' ? 'Confirme apenas se o dinheiro chegou à sua conta. O saldo será recalculado.' : 'O registro será cancelado e nenhum valor será descontado. Isso não estorna uma transferência bancária.'}</p>
        <form action={action} aria-busy={pending} className="grid gap-3">
          <input type="hidden" name="month" value={month} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="action" value={choice} />
          <Result state={state} />
          <div className="flex flex-wrap justify-end gap-2 max-[640px]:flex-col-reverse">
            <Button disabled={pending} onClick={() => ref.current?.close()}>Voltar</Button>
            <Button variant="primary" type="submit" disabled={pending || (choice === 'confirm' && !canConfirm)}>{pending ? 'Salvando…' : choice === 'confirm' ? 'Confirmar que recebi' : 'Confirmar cancelamento'}</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

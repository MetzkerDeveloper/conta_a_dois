'use client';

import { useActionState, useState } from 'react';
import { ChartPie, Equal, SlidersHorizontal, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Feedback } from '@/components/ui/feedback';
import { FieldLabel, FieldHint, Input, Select } from '@/components/ui/form-controls';
import { useHydrated } from '@/lib/use-hydrated';
import { saveRuleAction } from '../actions';
import { inputMoney } from '../month';
import { parseMoney } from '@/lib/money';
import type { MonthlyFinance } from '../service';

const modes = [
  { value: 'equal', label: 'Divisão igualitária', description: 'Cada pessoa assume metade das despesas.', icon: Equal },
  { value: 'proportional', label: 'Proporcional à renda', description: 'Cada pessoa contribui conforme sua renda.', icon: ChartPie },
  { value: 'fixed', label: 'Percentual personalizado', description: 'Definam a proporção para quem tem a maior renda.', icon: SlidersHorizontal },
] as const;

type Mode = typeof modes[number]['value'];

function readShare(value: string): number | null {
  try {
    const bps = parseMoney(value);
    return bps >= 0 && bps <= 10000 ? bps : null;
  } catch {
    return null;
  }
}

export function RuleForm({ household, members }: {
  household: MonthlyFinance['household'];
  members: MonthlyFinance['members'];
}) {
  const hydrated = useHydrated();
  const [state, action, pending] = useActionState(saveRuleAction, {});
  const [mode, setMode] = useState<Mode>(household.splitMode);
  const [share, setShare] = useState(inputMoney(household.higherShareBps));
  const [tiebreak, setTiebreak] = useState(household.tiebreakUserId ?? '');
  const [payer, setPayer] = useState(household.designatedPayerId ?? '');
  const [day, setDay] = useState(String(household.transferDay));
  const bps = mode === 'equal' ? 5000 : readShare(share);
  return (
    <form action={action} aria-busy={pending} className="grid min-w-0 gap-4">
      <fieldset disabled={!hydrated || pending} className="grid min-w-0 gap-4 border-0 p-0">
        <Card className="grid min-w-0 gap-4 p-4 sm:p-6">
          <h2>Divisão das despesas</h2>
          <fieldset className="grid min-w-0 gap-2 border-0 p-0">
            <legend className="sr-only">Como dividir as despesas?</legend>
            {modes.map(({ value, label, description, icon: Icon }) => (
              <label key={value} className={`relative m-0! flex! min-w-0 cursor-pointer items-center gap-3 rounded-xl border p-3 focus-within:outline-2 focus-within:outline-primary ${mode === value ? 'border-primary bg-primary-soft' : 'border-border'}`}>
                <Icon size={22} className="shrink-0 text-primary" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-muted">{description}</span>
                </span>
                <input type="radio" name="splitMode" value={value} checked={mode === value} onChange={() => setMode(value)} className="size-5! min-h-0! shrink-0 accent-primary" />
              </label>
            ))}
          </fieldset>
          {mode === 'fixed' ? (
            <>
              <div>
                <FieldLabel htmlFor="rule-share">Percentual de quem tem a maior renda</FieldLabel>
                <Input id="rule-share" name="sharePercent" value={share} onChange={(event) => setShare(event.target.value)} inputMode="decimal" maxLength={30} required aria-invalid={bps === null || undefined} aria-describedby="rule-share-hint" />
                <FieldHint id="rule-share-hint">De 0 a 100, com até duas casas decimais. Ex.: 70,50.</FieldHint>
              </div>
              <div>
                <FieldLabel htmlFor="rule-tiebreak">Se as rendas forem iguais</FieldLabel>
                <Select id="rule-tiebreak" name="tiebreakUserId" value={tiebreak} onChange={(event) => setTiebreak(event.target.value)}>
                  <option value="">Dividir 50/50</option>
                  {members.map((member) => <option key={member.userId} value={member.userId}>Aplicar o percentual a {member.displayName}</option>)}
                </Select>
              </div>
            </>
          ) : (
            <>
              <input type="hidden" name="sharePercent" value={inputMoney(household.higherShareBps)} />
              <input type="hidden" name="tiebreakUserId" value={tiebreak} />
            </>
          )}
          {mode === 'proportional' ? (
            <Feedback>A divisão será calculada automaticamente com base nas rendas da competência.</Feedback>
          ) : bps !== null ? (
            <div className="grid gap-2 rounded-xl bg-background p-3" aria-label="Prévia da divisão">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <div><span className="block text-xs text-muted">{mode === 'equal' ? 'Uma pessoa' : 'Maior renda'}</span><strong>{inputMoney(bps)}%</strong></div>
                <div className="text-right"><span className="block text-xs text-muted">{mode === 'equal' ? 'Outra pessoa' : 'Outra renda'}</span><strong>{inputMoney(10000 - bps)}%</strong></div>
              </div>
              <div className="flex h-3 overflow-hidden rounded-full bg-border" aria-hidden="true">
                <span className="bg-primary" style={{ width: `${bps / 100}%` }} />
                <span className="bg-muted" style={{ width: `${(10000 - bps) / 100}%` }} />
              </div>
              {mode === 'fixed' && <input aria-label="Ajustar percentual" type="range" min={0} max={10000} step={1} value={bps} onChange={(event) => setShare(inputMoney(Number(event.target.value)))} className="min-h-11! w-full accent-primary" />}
            </div>
          ) : null}
        </Card>
        <Card className="grid min-w-0 gap-4 p-4 sm:p-6">
          <h2>Organização dos pagamentos</h2>
          <div>
            <FieldLabel htmlFor="rule-payer">Pagador responsável</FieldLabel>
            <Select id="rule-payer" name="designatedPayerId" value={payer} onChange={(event) => setPayer(event.target.value)}>
              <option value="">Escolher em cada despesa</option>
              {members.map((member) => <option key={member.userId} value={member.userId}>{member.displayName}</option>)}
            </Select>
            <FieldHint>Define o responsável sugerido ao cadastrar novas despesas.</FieldHint>
          </div>
          <div>
            <FieldLabel htmlFor="rule-day">Dia de repasse</FieldLabel>
            <Input id="rule-day" name="transferDay" type="number" min={1} max={31} required value={day} onChange={(event) => setDay(event.target.value)} />
            <FieldHint>Nos meses mais curtos, será utilizado o último dia do mês.</FieldHint>
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-primary-soft p-3 text-sm">
            <Info size={19} className="shrink-0 text-primary" aria-hidden="true" />
            <p>Os ajustes valem para competências ainda sem lançamentos. Meses já iniciados mantêm a regra registrada.</p>
          </div>
          {state.error && <Feedback variant="error">{state.error}</Feedback>}
          {state.message && <Feedback variant="success">{state.message}</Feedback>}
          <Button variant="primary" type="submit" disabled={!hydrated || pending || (mode === 'fixed' && bps === null)}>{pending ? 'Salvando…' : 'Salvar combinado'}</Button>
        </Card>
      </fieldset>
    </form>
  );
}

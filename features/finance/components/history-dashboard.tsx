'use client';

import { selectCompetence } from '../competence-actions';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, FieldLabel } from '@/components/ui/form-controls';
import { HistoryChart } from './history-chart';
import {
  PiggyBank,
  ReceiptText,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { FinancialHistory } from '../history';
import { monthLabel } from '../month';
import { formatMoney } from '@/lib/money';
import {
  reserveScenario,
  safeCents,
  summarizeHistory,
} from '@/lib/settlement/financial-history';
import { RefreshFinance } from './navigation';
import { useHydrated } from '@/lib/use-hydrated';

export function HistoryDashboard({ data }: { data: FinancialHistory }) {
  const hydrated = useHydrated();
  const [selectedMonth, setSelectedMonth] = useState(data.month);
  const [percent, setPercent] = useState(50);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [range, setRange] = useState(data.range);
  const selected =
    data.rows.find((row) => row.month === selectedMonth) ?? data.rows.at(-1)!;
  const complete = data.rows.filter((row) => row.started && row.outlook);
  const summary = summarizeHistory(
    complete.map((row) => ({
      incomeCents: row.outlook!.incomeCents,
      expenseCents: row.expenseCents,
      remainingCents: row.outlook!.remainingCents,
    })),
  );
  const closed = complete.filter((row) => row.closed);
  const closedSummary = summarizeHistory(
    closed.map((row) => ({
      incomeCents: row.outlook!.incomeCents,
      expenseCents: row.expenseCents,
      remainingCents: row.outlook!.remainingCents,
    })),
  );
  const scenario = reserveScenario(
    selected.outlook?.remainingCents ?? 0,
    percent,
    selected.expenseCents,
  );
  const categoryPercent = (cents: number) =>
    Number((BigInt(cents) * 100n) / (categoryTotal || 1n));
  const previous =
    data.rows[data.rows.findIndex((row) => row.month === selected.month) - 1];
  const comparable =
    selected.started &&
    selected.outlook &&
    previous?.started &&
    previous.outlook;
  const categoryTotal = selected.categories.reduce(
    (sum, item) => sum + BigInt(item.amountCents),
    0n,
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Planejar o futuro</p>
          <h1>Evolução financeira</h1>
          <p className="muted">
            Entendam o ritmo das contas e quanto pode sobrar para os próximos
            planos.
          </p>
        </div>
        <RefreshFinance />
      </div>
      <Card className="mb-4 p-4">
        <form action={selectCompetence.bind(null, '/casal/evolucao')} className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-40">
            <FieldLabel htmlFor="history-end">Até a competência</FieldLabel>
            <Input id="history-end" name="month" type="month" defaultValue={data.month} min="2000-01" max="2199-12" required />
          </div>
          <div className="grid gap-1">
            <span className="text-sm font-medium">Período</span>
            <div role="group" aria-label="Período do histórico" className="flex gap-2">
              {(['6','12'] as const).map(value => <Button key={value} disabled={!hydrated} aria-pressed={range===value} variant={range===value?'primary':'secondary'} onClick={()=>setRange(value)}>{value} meses</Button>)}
            </div>
            <input type="hidden" name="periodo" value={range} />
          </div>
          <Button type="submit" disabled={!hydrated}>Atualizar período</Button>
        </form>
      </Card>
      <div className="mb-4 grid min-w-0 grid-cols-1 gap-3 min-[480px]:grid-cols-2 min-[1251px]:grid-cols-4">
        <section className="grid min-w-0 gap-2 rounded-xl border border-border bg-surface p-4 [&>strong]:text-xl [&>strong]:font-semibold [&>strong]:[overflow-wrap:anywhere] [&>small]:text-xs [&>small]:text-muted">
          <span className="flex items-center gap-2 text-sm text-muted [&>svg]:shrink-0 [&>svg]:text-primary">
            <Wallet size={18} />
            Renda no período
          </span>
          <strong>{formatMoney(summary.incomeCents)}</strong>
          <small>{summary.count} meses iniciados com as duas rendas</small>
        </section>
        <section className="grid min-w-0 gap-2 rounded-xl border border-border bg-surface p-4 [&>strong]:text-xl [&>strong]:font-semibold [&>strong]:[overflow-wrap:anywhere] [&>small]:text-xs [&>small]:text-muted">
          <span className="flex items-center gap-2 text-sm text-muted [&>svg]:shrink-0 [&>svg]:text-primary">
            <ReceiptText size={18} />
            Despesas no período
          </span>
          <strong>{formatMoney(summary.expenseCents)}</strong>
          <small>Nos mesmos meses com cálculo disponível</small>
        </section>
        <section className="grid min-w-0 gap-2 rounded-xl border border-border bg-surface p-4 [&>strong]:text-xl [&>strong]:font-semibold [&>strong]:[overflow-wrap:anywhere] [&>small]:text-xs [&>small]:text-muted">
          <span className="flex items-center gap-2 text-sm text-muted [&>svg]:shrink-0 [&>svg]:text-primary">
            <TrendingUp size={18} />
            Sobra prevista no período
          </span>
          <strong
            className={summary.remainingCents < 0 ? 'text-danger!' : ''}
          >
            {formatMoney(summary.remainingCents)}
          </strong>
          <small>Renda menos despesas, incluindo meses abertos</small>
        </section>
        <section className="grid min-w-0 gap-2 rounded-xl border border-border bg-surface p-4 [&>strong]:text-xl [&>strong]:font-semibold [&>strong]:[overflow-wrap:anywhere] [&>small]:text-xs [&>small]:text-muted">
          <span className="flex items-center gap-2 text-sm text-muted [&>svg]:shrink-0 [&>svg]:text-primary">
            <PiggyBank size={18} />
            Média mensal de sobra
          </span>
          <strong>{formatMoney(summary.averageRemainingCents)}</strong>
          <small>
            {closed.length} meses fechados · sobra total{' '}
            {formatMoney(closedSummary.remainingCents)}
          </small>
        </section>
      </div>
      <p className="notice">
        Sobra prevista = renda − cota de despesas, após o acerto entre vocês.
        Inclui contas a pagar e somente gastos registrados; não representa saldo
        bancário ou dinheiro já guardado. Meses sem lançamentos ficam fora dos
        indicadores, mesmo com renda fixa disponível.
      </p>
      {summary.count === 0 && (
        <section className="panel account-card">
          <h2>O histórico começa com o primeiro mês de vocês</h2>
          <p className="muted">
            Cadastrem as duas rendas e as despesas para acompanhar as sobras.
            Renda zero também pode ser cadastrada.
          </p>
          <form action={selectCompetence.bind(null, '/casal/rendas')}>
            <button className="text-link" name="month" value={data.month} type="submit">
              Cadastrar rendas
            </button>
          </form>
        </section>
      )}
      <HistoryChart rows={data.rows} selected={selected.month} onSelect={setSelectedMonth} hydrated={hydrated} />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 [&>h2]:capitalize" aria-live="polite">
        <h2>{monthLabel(selected.month)}</h2>
        <form action={selectCompetence.bind(null, '/casal')}>
          <button className="text-link" name="month" value={selected.month} type="submit">
            Abrir competência
          </button>
        </form>
      </div>
      {comparable && (
        <p className="rounded-xl border border-border bg-surface p-3 text-sm text-muted">
          Em relação ao mês anterior: renda{' '}
          {formatMoney(
            safeCents(
              BigInt(selected.outlook!.incomeCents) -
                BigInt(previous.outlook!.incomeCents),
            ),
          )}
          , despesas{' '}
          {formatMoney(
            safeCents(
              BigInt(selected.expenseCents) - BigInt(previous.expenseCents),
            ),
          )}
          , sobra{' '}
          {formatMoney(
            safeCents(
              BigInt(selected.outlook!.remainingCents) -
                BigInt(previous.outlook!.remainingCents),
            ),
          )}
          . Valores positivos indicam aumento.
        </p>
      )}
      {!selected.started && (
        <p className="notice">
          Este mês ainda não tem lançamentos. Os valores de renda abaixo são
          projeções da renda fixa e não entram nos indicadores do período.
        </p>
      )}
      {!selected.outlook && (
        <form className="notice" action={selectCompetence.bind(null, '/casal/rendas')}>
          <p>
            Faltam as rendas dos dois membros para calcular a sobra e simular a
            reserva desta competência.{' '}
            <button className="text-link" name="month" value={selected.month} type="submit">
              Ver rendas
            </button>
          </p>
        </form>
      )}
      <div className="my-5 grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-5 max-[900px]:grid-cols-1">
        <section className="panel account-card">
          <h2>Quanto deve sobrar para cada um</h2>
          <p className="muted">
            A cota segue a regra desta competência e a redistribuição aplicada.
          </p>
          <div className="my-6 grid grid-cols-2 gap-6 max-[640px]:grid-cols-1 [&_h3]:mb-4 [&_dl>div]:my-3 [&_dl>div]:flex [&_dl>div]:flex-wrap [&_dl>div]:justify-between [&_dl>div]:gap-2 [&_dl>div]:text-[13px] [&_dt]:text-muted [&_dd]:font-semibold">
            {data.members.map((member) => {
              const values = selected.outlook?.members.find(
                (item) => item.userId === member.userId,
              );
              return (
                <div key={member.userId}>
                  <h3>{member.displayName}</h3>
                  <dl>
                    <div>
                      <dt>Renda</dt>
                      <dd>
                        {values
                          ? formatMoney(values.incomeCents)
                          : 'A cadastrar'}
                      </dd>
                    </div>
                    <div>
                      <dt>Cota de despesas</dt>
                      <dd>{values ? formatMoney(values.shareCents) : '—'}</dd>
                    </div>
                    <div className="border-t border-border pt-3">
                      <dt>
                        {values && values.remainingCents < 0
                          ? 'Falta na renda'
                          : 'Sobra prevista'}
                      </dt>
                      <dd
                        className={
                          values && values.remainingCents < 0
                            ? 'text-danger!'
                            : ''
                        }
                      >
                        {values ? formatMoney(values.remainingCents) : '—'}
                      </dd>
                    </div>
                  </dl>
                </div>
              );
            })}
          </div>
          <p className="muted">
            Ainda a pagar neste mês: {formatMoney(selected.unpaidCents)}. Pagar
            uma conta ou confirmar um repasse não muda a sobra final prevista.
          </p>
        </section>
        <section className="panel account-card">
          <h2>Para onde vai o dinheiro</h2>
          {selected.categories.length === 0 ? (
            <p className="muted">Sem despesas registradas nesta competência.</p>
          ) : (
            <ul className="mt-6 grid list-none gap-5 [&_li>div]:flex [&_li>div]:justify-between [&_li>div]:gap-3 [&_li>div]:text-[13px] [&_progress]:mt-2 [&_progress]:h-[7px] [&_progress]:w-full [&_progress]:accent-primary">
              {[...selected.categories]
                .sort((a, b) => b.amountCents - a.amountCents)
                .map((category) => (
                  <li key={category.id}>
                    <div>
                      <span>{category.name}</span>
                      <strong className="text-right">{formatMoney(category.amountCents)} · {categoryPercent(category.amountCents)}%</strong>
                    </div>
                    <progress
                      value={categoryPercent(category.amountCents)}
                      max={100}
                      aria-label={`${category.name}: participação nas despesas`}
                    />
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>
      <Card className="my-6 grid min-w-0 gap-4 p-4 sm:p-6" aria-labelledby="reserve-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="reserve-title" className="flex items-center gap-2"><PiggyBank size={21} aria-hidden="true" />Simulador de reserva</h2>
          <Button disabled={!hydrated} aria-expanded={reserveOpen} aria-controls="reserve-content" onClick={()=>setReserveOpen(!reserveOpen)}>{reserveOpen?'Recolher simulador':'Abrir simulador'}</Button>
        </div>
        <p className="text-sm text-muted">Simule quanto poderia reservar por mês, sem registrar dinheiro guardado.</p>
        <div id="reserve-content" hidden={!reserveOpen} className={reserveOpen ? 'grid min-w-0 gap-5 min-[901px]:grid-cols-2' : undefined}>
        <div className="min-w-0">
          <p className="muted">
            Explore uma contribuição mensal com base na sobra de{' '}
            {monthLabel(selected.month)}. A simulação começa em zero, sem
            rendimentos e sem considerar uma reserva já existente.
          </p>
          <label htmlFor="reserve-percent" className="mt-4 block">
            Separar {percent}% da sobra positiva do casal
          </label>
          <input
            className="min-h-11! w-full accent-primary"
            id="reserve-percent"
            type="range"
            min="0"
            max="100"
            step="5"
            value={percent}
            onChange={(event) => setPercent(Number(event.target.value))}
            disabled={!hydrated || !selected.started || !selected.outlook}
          />
          <p className="muted">
            Cenário ilustrativo de seis meses das despesas registradas nesta
            competência. Ajustem a contribuição às necessidades de vocês.
          </p>
        </div>
        <div className="rounded-xl bg-primary-soft p-6 [&>div]:mb-[18px] [&_span]:block [&_span]:text-xs [&_span]:text-muted [&_strong]:mt-1 [&_strong]:block [&_strong]:text-[22px] [&_p]:text-[13px]" aria-live="polite">
          {selected.started && selected.outlook ? (
            <>
              <div>
                <span>Contribuição mensal simulada</span>
                <strong>{formatMoney(scenario.contributionCents)}</strong>
              </div>
              <div>
                <span>Em 12 meses, mantendo a contribuição</span>
                <strong>{formatMoney(scenario.annualCents)}</strong>
              </div>
              <div>
                <span>Referência: 6 meses de despesas</span>
                <strong>{formatMoney(scenario.targetCents)}</strong>
              </div>
              <p>
                {scenario.monthsToTarget
                  ? `${scenario.monthsToTarget} meses para chegar à referência, mantendo os valores deste cenário.`
                  : 'Cadastrem despesas e tenham sobra positiva para estimar um prazo.'}
              </p>
              {selected.outlook.remainingCents <= 0 && (
                <p className="text-danger!">
                  A renda registrada não deixa margem para uma contribuição
                  neste cenário.
                </p>
              )}
            </>
          ) : (
            <p className="muted">
              O simulador fica disponível quando o mês tiver lançamentos e as
              duas rendas.
            </p>
          )}
        </div>
        </div>
      </Card>
    </>
  );
}

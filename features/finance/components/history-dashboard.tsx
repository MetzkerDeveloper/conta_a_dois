'use client';

import { selectCompetence } from '../competence-actions';
import { useState } from 'react';
import {
  ChartNoAxesCombined,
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
  const maxCents = Math.max(
    1,
    ...data.rows.flatMap((row) => [
      row.expenseCents,
      row.outlook?.incomeCents ?? 0,
    ]),
  );
  const width = (cents: number) =>
    `${Number((BigInt(cents) * 10000n) / BigInt(maxCents)) / 100}%`;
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
      <form action={selectCompetence.bind(null, '/casal/evolucao')} className="my-6 flex flex-wrap items-end gap-4 [&>div]:flex-[1_1_180px] [&>div]:max-w-[260px] max-[640px]:[&>div]:max-w-none">
        <div>
          <label htmlFor="history-end">Até a competência</label>
          <input
            id="history-end"
            name="month"
            type="month"
            defaultValue={data.month}
            min="2000-01"
            max="2199-12"
            required
          />
        </div>
        <div>
          <label htmlFor="history-range">Histórico</label>
          <select id="history-range" name="periodo" defaultValue={data.range}>
            <option value="6">Últimos 6 meses</option>
            <option value="12">Últimos 12 meses</option>
          </select>
        </div>
        <button className="button secondary" type="submit">
          Atualizar período
        </button>
      </form>
      <div className="summary-grid finance-summary">
        <section className="panel stat">
          <span className="stat-label">
            <Wallet size={18} />
            Renda no período
          </span>
          <strong>{formatMoney(summary.incomeCents)}</strong>
          <small>{summary.count} meses iniciados com as duas rendas</small>
        </section>
        <section className="panel stat">
          <span className="stat-label">
            <ReceiptText size={18} />
            Despesas no período
          </span>
          <strong>{formatMoney(summary.expenseCents)}</strong>
          <small>Nos mesmos meses com cálculo disponível</small>
        </section>
        <section className="panel stat">
          <span className="stat-label">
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
        <section className="panel stat">
          <span className="stat-label">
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
      <section
        className="panel account-card my-6!"
        aria-labelledby="history-title"
      >
        <div className="section-heading">
          <h2 id="history-title">
            <ChartNoAxesCombined size={20} />
            Renda × despesas
          </h2>
          <span className="period-status">Selecione um mês para explorar</span>
        </div>
        <div className="my-5 flex flex-wrap items-center gap-x-[22px] gap-y-2 text-[13px] [&>span]:flex [&>span]:items-center [&>span]:gap-2 [&_i]:size-3 [&_i]:rounded">
          <span>
            <i className="bg-primary" />
            Renda
          </span>
          <span>
            <i className="bg-[var(--chart-expense)]" />
            Despesas
          </span>
        </div>
        <div className="grid gap-1.5">
          {data.rows.map((row) => (
            <button
              key={row.month}
              type="button"
              className="grid w-full cursor-pointer grid-cols-[155px_minmax(50px,1fr)_160px] items-center gap-5 rounded-[10px] border border-transparent px-3 py-3.5 text-left text-foreground hover:border-border hover:bg-primary-soft aria-pressed:border-border aria-pressed:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary max-[640px]:grid-cols-2 max-[640px]:gap-2.5"
              disabled={!hydrated}
              aria-pressed={row.month === selected.month}
              onClick={() => setSelectedMonth(row.month)}
              aria-label={`${monthLabel(row.month)}: ${row.started ? (row.outlook ? `renda ${formatMoney(row.outlook.incomeCents)}, despesas ${formatMoney(row.expenseCents)}, sobra ${formatMoney(row.outlook.remainingCents)}` : 'rendas incompletas') : 'sem lançamentos'}`}
            >
              <span className="text-[13px] capitalize">
                {monthLabel(row.month)}
              </span>
              <span className="grid gap-[5px] max-[640px]:col-span-2 max-[640px]:row-start-2">
                <span className="block h-2 overflow-hidden rounded bg-border [&>i]:block [&>i]:h-full [&>i]:rounded-[inherit]">
                  <i
                    className="bg-primary"
                    style={{
                      width:
                        row.started && row.outlook
                          ? width(row.outlook.incomeCents)
                          : '0%',
                    }}
                  />
                </span>
                <span className="block h-2 overflow-hidden rounded bg-border [&>i]:block [&>i]:h-full [&>i]:rounded-[inherit]">
                  <i
                    className="bg-[var(--chart-expense)]"
                    style={{
                      width: row.started ? width(row.expenseCents) : '0%',
                    }}
                  />
                </span>
              </span>
              <span className="text-right text-[13px] font-semibold max-[640px]:col-start-2 max-[640px]:row-start-1 [&>small]:mt-1 [&>small]:block [&>small]:text-[11px] [&>small]:font-normal [&>small]:text-muted">
                {row.started
                  ? row.outlook
                    ? formatMoney(row.outlook.remainingCents)
                    : 'Rendas incompletas'
                  : 'Sem lançamentos'}
                <small>
                  {row.started
                    ? row.closed
                      ? 'Fechado'
                      : 'Em aberto · previsão'
                    : 'Fora dos indicadores'}
                </small>
              </span>
            </button>
          ))}
        </div>
      </section>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 [&>h2]:capitalize" aria-live="polite">
        <h2>{monthLabel(selected.month)}</h2>
        <form action={selectCompetence.bind(null, '/casal')}>
          <button className="text-link" name="month" value={selected.month} type="submit">
            Abrir competência
          </button>
        </form>
      </div>
      {comparable && (
        <p className="muted mt-3 mb-5 text-[13px]">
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
                      <strong>{formatMoney(category.amountCents)}</strong>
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
      <section
        className="panel account-card my-6! grid grid-cols-2 gap-8 max-[900px]:grid-cols-1 [&_h2]:my-2.5 [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2.5 [&_label]:mt-6 [&_input[type=range]]:min-h-11 [&_input[type=range]]:w-full [&_input[type=range]]:px-0! [&_input[type=range]]:accent-primary"
        aria-labelledby="reserve-title"
      >
        <div>
          <p className="eyebrow">Próximo passo</p>
          <h2 id="reserve-title">
            <PiggyBank size={21} />
            Simulador de reserva
          </h2>
          <p className="muted">
            Explore uma contribuição mensal com base na sobra de{' '}
            {monthLabel(selected.month)}. A simulação começa em zero, sem
            rendimentos e sem considerar uma reserva já existente.
          </p>
          <label htmlFor="reserve-percent">
            Separar {percent}% da sobra positiva do casal
          </label>
          <input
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
      </section>
      <section className="panel account-card">
        <h2>Histórico em números</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full border-collapse text-[13px] whitespace-nowrap [&_th]:border-b [&_td]:border-b [&_th]:border-border [&_td]:border-border [&_th]:px-3 [&_td]:px-3 [&_th]:py-3.5 [&_td]:py-3.5 [&_th]:text-right [&_td]:text-right [&_th:first-child]:text-left [&_thead_th]:font-medium [&_thead_th]:text-muted [&_tbody_th]:font-medium [&_tbody_th]:capitalize">
            <caption className="sr-only">
              Renda, despesas e sobra prevista por competência
            </caption>
            <thead>
              <tr>
                <th scope="col">Competência</th>
                <th scope="col">Renda</th>
                <th scope="col">Despesas</th>
                <th scope="col">Sobra prevista</th>
                <th scope="col">Estado</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.month}>
                  <th scope="row">
                    <form action={selectCompetence.bind(null, '/casal')}>
                      <button className="text-link" type="submit" name="month" value={row.month}>
                        {monthLabel(row.month)}
                      </button>
                    </form>
                  </th>
                  <td>
                    {row.started && row.outlook
                      ? formatMoney(row.outlook.incomeCents)
                      : '—'}
                  </td>
                  <td>{row.started ? formatMoney(row.expenseCents) : '—'}</td>
                  <td
                    className={
                      row.outlook && row.outlook.remainingCents < 0
                        ? 'text-danger!'
                        : ''
                    }
                  >
                    {row.started && row.outlook
                      ? formatMoney(row.outlook.remainingCents)
                      : '—'}
                  </td>
                  <td>
                    {!row.started
                      ? 'Sem lançamentos'
                      : row.closed
                        ? 'Fechado'
                        : row.outlook
                          ? 'Em aberto'
                          : 'Rendas incompletas'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

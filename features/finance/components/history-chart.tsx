'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatMoney } from '@/lib/money';
import { monthLabel } from '../month';
import type { FinancialHistory } from '../history';
import { chartScale, chartHeight, chartValue } from '../history-chart-data';

type Row = FinancialHistory['rows'][number];
const shortMonth = (month: string) => new Intl.DateTimeFormat('pt-BR', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(new Date(month + '-01T12:00:00Z'));
function status(row: Row) {
  return !row.started ? 'Sem lançamentos' : row.closed ? 'Fechado' : row.outlook ? 'Em aberto' : 'Rendas incompletas';
}
function label(row: Row) {
  return monthLabel(row.month) + ': ' + (!row.started ? 'sem lançamentos' : row.outlook ? 'renda ' + formatMoney(row.outlook.incomeCents) + ', despesas ' + formatMoney(row.expenseCents) + ', sobra ' + formatMoney(row.outlook.remainingCents) : 'rendas incompletas');
}

export function HistoryChart({ rows, selected, onSelect, hydrated }: {
  rows: Row[]; selected: string; onSelect: (month: string) => void; hydrated: boolean;
}) {
  const [view, setView] = useState<'chart' | 'table'>('chart');
  const scale = chartScale(rows);
  const current = rows.find(row => row.month === selected);
  return (
    <Card className="grid min-w-0 gap-4 p-4 sm:p-6" aria-labelledby="history-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 id="history-title">Comportamento financeiro</h2><p className="mt-1 text-xs text-muted">Selecione um mês para explorar os detalhes abaixo.</p></div>
        <div role="group" aria-label="Visualização do histórico" className="flex flex-wrap gap-2">
          <Button disabled={!hydrated} aria-pressed={view === 'chart'} variant={view === 'chart' ? 'primary' : 'secondary'} onClick={() => setView('chart')}>Gráfico</Button>
          <Button disabled={!hydrated} aria-pressed={view === 'table'} variant={view === 'table' ? 'primary' : 'secondary'} onClick={() => setView('table')}>Tabela</Button>
        </div>
      </div>
      {view === 'chart' ? (
        <>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
            <span className="flex items-center gap-2"><i className="size-3 rounded-sm bg-primary" />Renda</span>
            <span className="flex items-center gap-2"><i className="size-3 rounded-sm bg-[var(--chart-expense)]" />Despesas</span>
            <span className="flex items-center gap-2"><i className="size-2.5 rotate-45 border-2 border-foreground bg-surface" />Sobra prevista</span>
          </div>
          <div className="min-w-0 overflow-x-auto pb-2" role="region" aria-label="Gráfico mensal, deslize para ver outros meses" tabIndex={0}>
            <div className="flex min-w-max gap-1">
              <div className="relative h-44 w-[74px] shrink-0 text-[10px] text-muted" aria-hidden="true">
                {scale.ticks.map(tick => <span key={tick} className="absolute right-1 -translate-y-1/2 text-right" style={{top: (100-chartHeight(tick,scale))*1+'%'}}>{formatMoney(tick)}</span>)}
              </div>
              <div className="relative flex min-w-[240px] flex-1 gap-1" style={{width: Math.max(240, rows.length*49)+'px'}}>
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44">
                  {scale.ticks.map(tick => <span key={tick} className="absolute inset-x-0 border-t border-border" style={{top:100-chartHeight(tick,scale)+'%'}} />)}
                </div>
                {rows.map(row => {
                  const values = chartValue(row);
                  const zero = chartHeight(0,scale);
                  const selectedRow = row.month === selected;
                  return <button type="button" key={row.month} disabled={!hydrated} aria-pressed={selectedRow} aria-label={label(row)} onClick={() => onSelect(row.month)} className="relative grid min-w-11 flex-1 gap-2 rounded-lg px-1 text-xs focus-visible:outline-2 focus-visible:outline-primary aria-pressed:bg-primary-soft/70 hover:bg-primary-soft/40">
                    <span className="relative block h-44" aria-hidden="true">
                      {values.income !== null && <i className="absolute left-[12%] w-[34%] rounded-t-sm bg-primary" style={{bottom:zero+'%',height:chartHeight(values.income,scale)-zero+'%'}} />}
                      {values.expense !== null && <i className="absolute right-[12%] w-[34%] rounded-t-sm bg-[var(--chart-expense)]" style={{bottom:zero+'%',height:chartHeight(values.expense,scale)-zero+'%'}} />}
                      {values.remaining !== null && <i className="absolute left-1/2 size-2.5 -translate-x-1/2 translate-y-1/2 rotate-45 border-2 border-foreground bg-surface" style={{bottom:chartHeight(values.remaining,scale)+'%'}} />}
                    </span>
                    <span className="min-h-8 text-[10px] leading-tight capitalize">{shortMonth(row.month)}</span>
                  </button>;
                })}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="min-w-0 overflow-x-auto" role="region" aria-label="Tabela de histórico financeiro" tabIndex={0}>
          <table className="w-full border-collapse text-xs whitespace-nowrap [&_th]:border-b [&_td]:border-b [&_th]:border-border [&_td]:border-border [&_th]:p-3 [&_td]:p-3 [&_th]:text-left [&_td]:text-right">
            <caption className="sr-only">Renda, despesas e sobra prevista por competência</caption>
            <thead><tr>{['Competência','Renda','Despesas','Sobra prevista','Estado'].map(title => <th key={title} scope="col">{title}</th>)}</tr></thead>
            <tbody>{rows.map(row => <tr key={row.month} className={selected === row.month ? 'bg-primary-soft' : undefined}>
              <th scope="row"><button type="button" className="text-link min-h-11 capitalize" disabled={!hydrated} aria-label={label(row)} aria-pressed={row.month === selected} onClick={() => onSelect(row.month)}>{monthLabel(row.month)}</button></th>
              <td>{row.started && row.outlook ? formatMoney(row.outlook.incomeCents) : '—'}</td>
              <td>{row.started ? formatMoney(row.expenseCents) : '—'}</td>
              <td className={row.started && (row.outlook?.remainingCents ?? 0) < 0 ? 'text-danger!' : undefined}>{row.started && row.outlook ? formatMoney(row.outlook.remainingCents) : '—'}</td>
              <td><Badge variant={row.closed ? 'success' : row.started && !row.outlook ? 'warning' : 'neutral'}>{status(row)}</Badge></td>
            </tr>)}</tbody>
          </table>
        </div>
      )}
      {current && <div className="grid min-w-0 gap-3 rounded-xl bg-background p-3" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2"><strong className="capitalize">{monthLabel(current.month)}</strong><Badge variant={current.closed ? 'success' : 'neutral'}>{status(current)}</Badge></div>
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {([{name:'Renda',value:chartValue(current).income},{name:'Despesas',value:chartValue(current).expense},{name:'Sobra prevista',value:chartValue(current).remaining}]).map(item => <div key={item.name} className="min-w-0"><dt className="text-xs text-muted">{item.name}</dt><dd className="mt-1 font-semibold [overflow-wrap:anywhere]">{item.value === null ? '—' : formatMoney(item.value)}</dd></div>)}
        </dl>
      </div>}
    </Card>
  );
}

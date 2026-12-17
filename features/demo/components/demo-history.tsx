'use client';
import { useState } from 'react';
import { HistoryChart } from '@/features/finance/components/history-chart';
import { shiftMonth } from '@/features/finance/month';
import { monthlyOutlook, reserveScenario, summarizeHistory } from '@/lib/settlement/financial-history';
import { formatMoney } from '@/lib/money';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useHydrated } from '@/lib/use-hydrated';
import { DEMO_MONTH } from '../data';
import { useDemo } from './demo-provider';

export function DemoHistory() {
  const {members,rule,result}=useDemo();
  const hydrated=useHydrated();
  const [range,setRange]=useState(6);
  const [selected,setSelected]=useState(DEMO_MONTH);
  const [percent,setPercent]=useState(50);
  const [open,setOpen]=useState(false);
  const rows=Array.from({length:range},(_,index)=>{
    const month=shiftMonth(DEMO_MONTH,index-range+1);
    const current=month===DEMO_MONTH;
    const expenseCents=current?result.totalCents:[390000,420000,380000,450000,410000][Number(month.slice(5))%5]!;
    const outlook=monthlyOutlook({members:current?members:[{userId:'ana',incomeCents:700000},{userId:'bruno',incomeCents:300000}],rule:current?rule:{mode:'fixed',higherShareBps:7000},totalCents:expenseCents,redistribute:false});
    return {month,started:true,closed:!current,expenseCents,unpaidCents:current?result.unpaidCents:0,outlook,categories:[]};
  });
  const summary=summarizeHistory(rows.map(row=>({incomeCents:row.outlook!.incomeCents,expenseCents:row.expenseCents,remainingCents:row.outlook!.remainingCents})));
  const current=rows.find(row=>row.month===selected)??rows.at(-1)!;
  const scenario=reserveScenario(current.outlook!.remainingCents,percent,current.expenseCents);
  return <div className="grid gap-4 min-w-0">
    <Card className="flex flex-wrap items-center gap-2 p-4"><span className="flex-1 text-sm">Histórico fictício até novembro de 2026</span>{[6,12].map(n=><Button key={n} aria-pressed={range===n} variant={range===n?'primary':'secondary'} disabled={!hydrated} onClick={()=>{setRange(n);setSelected(DEMO_MONTH);}}>{n} meses</Button>)}</Card>
    <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">{[{label:'Renda no período',cents:summary.incomeCents},{label:'Despesas no período',cents:summary.expenseCents},{label:'Sobra prevista',cents:summary.remainingCents},{label:'Média mensal de sobra',cents:summary.averageRemainingCents}].map(item=><Card key={item.label} className="grid min-w-0 gap-2 p-4"><span className="text-sm text-muted">{item.label}</span><strong className="text-xl [overflow-wrap:anywhere]">{formatMoney(item.cents)}</strong></Card>)}</div>
    <HistoryChart rows={rows} selected={current.month} onSelect={setSelected} hydrated={hydrated}/>
    <Card className="grid gap-3 p-4"><div className="flex flex-wrap justify-between gap-2"><h2>Simulador de reserva</h2><Button disabled={!hydrated} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Recolher simulador':'Abrir simulador'}</Button></div>{open&&<><label htmlFor="demo-reserve">Separar {percent}% da sobra positiva</label><input id="demo-reserve" type="range" min="0" max="100" step="5" value={percent} onChange={event=>setPercent(Number(event.target.value))}/><div className="grid gap-2 rounded-xl bg-primary-soft p-4"><span>Contribuição mensal simulada</span><strong>{formatMoney(scenario.contributionCents)}</strong><span>Em 12 meses</span><strong>{formatMoney(scenario.annualCents)}</strong><span>Referência: seis meses de despesas</span><strong>{formatMoney(scenario.targetCents)}</strong></div></>}<p className="text-xs text-muted">A sobra é uma previsão, não representa dinheiro já guardado.</p></Card>
  </div>;
}

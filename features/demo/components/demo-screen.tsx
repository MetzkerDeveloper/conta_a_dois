'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { DashboardOverview } from '@/features/finance/components/dashboard-overview';
import { summarizeCategories } from '@/features/finance/dashboard-summary';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Select, FieldLabel } from '@/components/ui/form-controls';
import { MoneyInput } from '@/features/finance/components/money-input';
import { useHydrated } from '@/lib/use-hydrated';
import { DemoHistory } from './demo-history';
import { DemoCategories } from './demo-categories';
import { DemoSettlements } from './demo-settlements';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CircleAlert,
  ReceiptText,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Wallet,
} from 'lucide-react';
import { formatMoney, parseMoney } from '@/lib/money';
import { useDemo } from './demo-provider';
import { ExpenseDialog } from './expense-dialog';

type Section = 'painel' | 'despesas' | 'rendas' | 'repasses' | 'ajustes' | 'evolucao' | 'categorias';
const titles: Record<Section, [string, string]> = {
  painel: ['Ana & Bruno', 'Uma visão do mês para vocês seguirem em dia.'],
  despesas: ['Despesas do mês', 'Acompanhem o que já foi pago e o que ainda falta.'],
  rendas: ['Rendas do mês', 'As rendas do mês ajudam a definir a divisão.'],
  repasses: ['Repasses do mês', 'Registre o envio e confirme o recebimento na simulação.'],
  ajustes: ['Ajustes do casal', 'Definam a divisão e a organização financeira.'],
  evolucao: ['Evolução financeira', 'Acompanhem o comportamento financeiro do casal.'],
  categorias: ['Categorias', 'Organize seus lançamentos por tipo de despesa.'],
};

export function DemoScreen({ section }: { section: Section }) {
  const { notice } = useDemo();
  return (
    <>
      <div className="page-heading max-[640px]:flex-wrap">
        <div>
          <p className="eyebrow">
            Novembro de 2026
          </p>
          <h1>{titles[section][0]}</h1>
          <p className="muted">{titles[section][1]}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 max-[640px]:basis-full">
          {(section === 'painel' || section === 'despesas') && (
            <ExpenseDialog />
          )}
        </div>
      </div>
      <div className="mb-4 flex items-start gap-2 rounded-xl border border-border bg-surface p-3 text-sm text-muted">
        <CircleAlert size={18} className="shrink-0 text-primary" aria-hidden="true" />
        <span>
          Este é um espaço de demonstração com dados fictícios. As alterações
          duram até recarregar a página.
        </span>
      </div>
      <div role="status" className={notice ? 'notice' : 'sr-only'}>
        {notice}
      </div>
      {section === 'painel' && <Dashboard />}
      {section === 'despesas' && <Suspense fallback={<p>Carregando despesas…</p>}><FilteredExpenses /></Suspense>}
      {section === 'rendas' && <Incomes />}
      {section === 'repasses' && <DemoSettlements />}
      {section === 'evolucao' && <DemoHistory />}
      {section === 'categorias' && <DemoCategories />}
      {section === 'ajustes' && <Settings />}
    </>
  );
}

function TransferCard() {
  const { result, members } = useDemo();
  const name = (id: string) =>
    members.find((member) => member.userId === id)!.name;
  const transfer = result.transfer;
  return (
    <section className="transfer-card">
      <div className="transfer-top">
        <span className="eyebrow">Acerto do mês</span>
        <span className="subtle-badge">
          {transfer ? 'Repasse sugerido' : 'Sem repasse'}
        </span>
      </div>
      <div className="transfer-main">
        <div>
          <p>
            {transfer
              ? `${name(transfer.from)} repassa para ${name(transfer.to)}`
              : 'Nenhum valor a repassar'}
          </p>
          <strong className="transfer-value">
            {formatMoney(transfer?.amountCents ?? 0)}
          </strong>
          <p className="transfer-caption">
            {result.unpaidCents > 0
              ? 'Há contas pendentes. O acerto pode mudar quando forem pagas.'
              : 'Considerando todas as despesas pagas deste mês.'}
          </p>
        </div>
        <span className="transfer-symbol">
          <ArrowUpRight size={32} strokeWidth={1.5} />
        </span>
      </div>
      <div className="transfer-bottom">
        <span>
          <CalendarDays size={16} />
          Dia de repasse: 25 de novembro
        </span>
        <Link href="/repasses">
          Ver detalhes <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}

function Dashboard() {
  const { result, expenses, members } = useDemo();
  return (
    <>
      <DashboardOverview incomeCents={members.reduce((sum,member)=>sum+member.incomeCents,0)} expenseCents={result.totalCents} unpaidCents={result.unpaidCents} incomesComplete categories={summarizeCategories(expenses.map(item=>({categoryId:item.category,amountCents:item.amountCents})), [...new Set(expenses.map(item=>item.category))].map(name=>({id:name,name})))} shares={members.map(member=>({id:member.userId,label:member.name,cents:result.shares[member.userId]!}))} incomesHref="/rendas" pendingHref="/despesas?status=pending" />
      <div className="dashboard-grid">
        <TransferCard />
        <section className="panel split-card">
          <div className="section-heading">
            <h2>A divisão de vocês</h2>
            <Link
              className="icon-button"
              href="/ajustes"
              aria-label="Ajustar divisão"
            >
              <SlidersHorizontal size={18} />
            </Link>
          </div>
          <p className="muted">Cada um com a sua parte. Tudo combinado.</p>
          <div className="split-track" aria-hidden="true">
            <span
              style={{
                width: `${result.totalCents ? (result.shares[members[0].userId]! / result.totalCents) * 100 : 50}%`,
              }}
            />
          </div>
          {members.map((member, index) => (
            <div className="split-row" key={member.userId}>
              <span className={`dot dot-${index}`} />
              <span>{member.name}</span>
              <strong>
                {result.totalCents
                  ? Math.round(
                      (result.shares[member.userId]! / result.totalCents) * 100,
                    )
                  : 50}
                %
              </strong>
              <span className="money">
                {formatMoney(result.shares[member.userId]!)}
              </span>
            </div>
          ))}
        </section>
      </div>
      <div className="dashboard-grid lower-grid">
        <ExpenseList compact initialStatus="" />
        <section className="panel member-summary">
          <div className="section-heading">
            <h2>Como fica para cada um</h2>
            <Link href="/rendas" className="text-link">
              Rendas <ArrowRight size={14} />
            </Link>
          </div>
          {members.map((member, index) => (
            <div className="member-block" key={member.userId}>
              <div className="member-name">
                <span className={`avatar avatar-${index}`}>
                  {member.name[0]}
                </span>
                <strong>{member.name}</strong>
              </div>
              <dl>
                <div>
                  <dt>Sua cota</dt>
                  <dd>{formatMoney(result.shares[member.userId]!)}</dd>
                </div>
                <div>
                  <dt>Já pagou</dt>
                  <dd>{formatMoney(result.paid[member.userId]!)}</dd>
                </div>
                <div className="balance">
                  <dt>
                    {result.balances[member.userId]! < 0 ? (
                      <>
                        <ArrowDownLeft size={14} />A receber
                      </>
                    ) : (
                      <>
                        <ArrowUpRight size={14} />
                        Saldo a cobrir
                      </>
                    )}
                  </dt>
                  <dd>
                    {formatMoney(Math.abs(result.balances[member.userId]!))}
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}

function FilteredExpenses() {
  const params = useSearchParams();
  return <ExpenseList key={params.get('status') ?? ''} initialStatus={params.get('status') === 'pending' ? 'pending' : ''} />;
}

function ExpenseList({ compact = false, initialStatus = '' }: { compact?: boolean; initialStatus?: string }) {
  const { expenses, setExpenses, setNotice, members, categoryItems } = useDemo();
  const [category, setCategory] = useState('Todas');
  const [search,setSearch] = useState('');
  const [status,setStatus] = useState(initialStatus);
  const hydrated = useHydrated();
  const filtered = expenses
    .filter(expense => (category === 'Todas' || expense.category === category) && (!status || (status === 'paid' ? !!expense.paidByUserId : !expense.paidByUserId)) && expense.description.toLocaleLowerCase('pt-BR').includes(search.trim().toLocaleLowerCase('pt-BR')))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const visible = compact ? filtered.filter(item=>!item.paidByUserId).slice(0, 5) : filtered;
  return (
    <section className="panel expense-list">
      <div className="section-heading">
        <h2>{compact ? 'Próximas contas a pagar' : 'Despesas de novembro'}</h2>
        {compact ? (
          <Link href="/despesas" className="text-link">
            Ver todas <ArrowRight size={14} />
          </Link>
        ) : (
          <div>
            <label className="sr-only" htmlFor="filter">
              Filtrar por categoria
            </label>
            <Select
              id="filter"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>Todas</option>
              {[...new Set([...categoryItems.map(item=>item.name),...expenses.map(item=>item.category)])].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </Select>
          </div>
        )}
      </div>
      {!compact && <div className="my-3 grid gap-3 sm:grid-cols-2">
        <div className="relative"><FieldLabel htmlFor="demo-search">Buscar despesa</FieldLabel><Input id="demo-search" type="search" placeholder="Nome da despesa" value={search} onChange={event=>setSearch(event.target.value)} /></div>
        <div><FieldLabel htmlFor="demo-payment">Pagamento</FieldLabel><Select id="demo-payment" value={status} onChange={event=>setStatus(event.target.value)}><option value="">Todos</option><option value="pending">A pagar</option><option value="paid">Pagas</option></Select></div>
      </div>}
      {visible.length === 0 ? (
        <div className="empty-state">
          <ReceiptText size={28} />
          <h3>Nenhuma despesa por aqui.</h3>
          <p>
            {category === 'Todas'
              ? 'Use “Nova despesa” para começar.'
              : 'Experimente selecionar outra categoria.'}
          </p>
        </div>
      ) : (
        <ul className="expense-rows">
          {visible.map((expense) => (
            <li key={expense.id}>
              <span className="expense-icon">
                <ReceiptText size={19} />
              </span>
              <div className="expense-description">
                <strong>{expense.description}</strong>
                <small>
                  {expense.category} <span aria-hidden="true">·</span>{' '}
                  {expense.dueDate.slice(8)}/11
                </small>
              </div>
              <div className="expense-amount">
                <strong>{formatMoney(expense.amountCents)}</strong>
                <Badge variant={expense.paidByUserId ? 'success' : 'warning'}>
                  {expense.paidByUserId ? (
                    <>
                      <Check size={12} />
                      Pago por{' '}
                      {
                        members.find((m) => m.userId === expense.paidByUserId)
                          ?.name
                      }
                    </>
                  ) : (
                    'A pagar'
                  )}
                </Badge>
              </div>
              {!compact && (
                <button
                  disabled={!hydrated}
                  className="icon-button delete-button"
                  aria-label={`Excluir ${expense.description}`}
                  onClick={() => {
                    setExpenses((items) =>
                      items.filter((item) => item.id !== expense.id),
                    );
                    setNotice(
                      `${expense.description} removida da demonstração.`,
                    );
                  }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {compact && (
        <div className="list-footer">
          <span className="dot" />
          {
            expenses.filter((expense) => expense.paidByUserId === null).length
          }{' '}
          contas pendentes neste mês
        </div>
      )}
    </section>
  );
}

function Incomes() {
  const { members, setMembers, setNotice } = useDemo();
  const [values, setValues] = useState(() =>
    members.map((member) =>
      formatMoney(member.incomeCents).replace('R$', '').trim(),
    ),
  );
  const hydrated = useHydrated();
  const [error, setError] = useState('');
  return (
    <Card className="grid gap-3 p-4 sm:p-6">
      <div className="section-heading">
        <h2>Rendas líquidas de novembro</h2>
        <Wallet size={20} />
      </div>
      <p className="muted">
        Informe o valor que entra na conta depois dos descontos.
      </p>
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            const amounts = values.map(parseMoney);
            if (amounts.reduce((total,amount)=>total+BigInt(amount),0n)>BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('Total inválido.');
            if (amounts.some((amount) => amount < 0))
              throw new Error('A renda não pode ser negativa.');
            setMembers([
              { ...members[0], incomeCents: amounts[0]! },
              { ...members[1], incomeCents: amounts[1]! },
            ]);
            setError('');
            setNotice(
              'Rendas atualizadas na demonstração. A divisão foi recalculada.',
            );
          } catch {
            setError(
              'Informe rendas válidas, iguais ou maiores que zero. Ex.: 7.000,00.',
            );
          }
        }}
      >
        {members.map((member, index) => (
          <div key={member.userId}>
            <FieldLabel htmlFor={`income-${member.userId}`}>
              {member.name} · renda líquida (R$)
            </FieldLabel>
            <MoneyInput
              id={`income-${member.userId}`}
              disabled={!hydrated}
              value={values[index]}
              onChange={(event) =>
                setValues((items) =>
                  items.map((item, i) =>
                    i === index ? event.target.value : item,
                  ),
                )
              }
              onBlur={(event) => { const value=event.currentTarget.value; setValues(items=>items.map((item,i)=>i===index?value:item)); }}
              aria-invalid={!!error}
              aria-describedby={error ? 'income-error' : undefined}
              required
            />
          </div>
        ))}
        {error && (
          <p className="field-error" id="income-error" role="alert">
            {error}
          </p>
        )}
        <Button variant="primary" disabled={!hydrated} type="submit">
          Atualizar rendas
        </Button>
      </form>
    </Card>
  );
}

function Settings() {
  const { rule, setRule, resetDemo } = useDemo();
  const hydrated = useHydrated();
  const share = rule.mode === 'equal' ? 5000 : rule.higherShareBps;
  return (
    <div className="grid gap-4">
      <Card className="grid gap-4 p-4 sm:p-6">
        <h2>Divisão das despesas</h2>
        <fieldset disabled={!hydrated} className="grid gap-2 border-0 p-0">
          <legend className="sr-only">Como dividir as despesas?</legend>
          {([{value:'equal',label:'Divisão igualitária',desc:'Cada pessoa assume metade das despesas.'},{value:'proportional',label:'Proporcional à renda',desc:'Cada pessoa contribui conforme sua renda.'},{value:'fixed',label:'Percentual personalizado',desc:'Definam a proporção para quem tem a maior renda.'}] as const).map(item=>
            <label key={item.value} className={`m-0! flex! cursor-pointer items-center gap-3 rounded-xl border p-3 ${rule.mode===item.value?'border-primary bg-primary-soft':'border-border'}`}>
              <span className="min-w-0 flex-1"><strong className="block">{item.label}</strong><span className="text-xs text-muted">{item.desc}</span></span>
              <input type="radio" name="demo-rule" value={item.value} checked={rule.mode===item.value} onChange={()=>setRule({...rule,mode:item.value})} className="size-5! min-h-0! accent-primary" />
            </label>)}
        </fieldset>
        {rule.mode !== 'proportional' && <div className="grid gap-3 rounded-xl bg-background p-3">
          <div className="flex justify-between gap-2"><strong>{share/100}%</strong><strong>{(10000-share)/100}%</strong></div>
          <div aria-hidden="true" className="flex h-3 overflow-hidden rounded-full bg-muted"><span className="bg-primary" style={{width:share/100+'%'}} /></div>
          {rule.mode==='fixed' && <><FieldLabel htmlFor="share">Percentual de quem tem a maior renda</FieldLabel><input id="share" type="range" min="0" max="10000" step="1" value={rule.higherShareBps} disabled={!hydrated} onChange={event=>setRule({...rule,higherShareBps:Number(event.target.value)})} className="min-h-11! w-full accent-primary" /><FieldLabel htmlFor="tiebreak">Se as rendas forem iguais</FieldLabel><Select id="tiebreak" value={rule.tiebreakUserId??''} onChange={event=>setRule({...rule,tiebreakUserId:event.target.value||undefined})}><option value="">Dividir 50/50</option><option value="ana">Aplicar o percentual a Ana</option><option value="bruno">Aplicar o percentual a Bruno</option></Select></>}
        </div>}
        <p className="text-sm text-muted">Nesta simulação a regra muda imediatamente. No espaço real, meses iniciados preservam a regra registrada.</p>
      </Card>
      <Card className="grid gap-3 p-4 sm:p-6"><h2>Recomeçar a demonstração</h2><p className="text-sm text-muted">Restaura as despesas, rendas e configurações fictícias.</p><Button disabled={!hydrated} onClick={resetDemo}><RotateCcw size={16} /> Restaurar exemplo</Button></Card>
    </div>
  );
}

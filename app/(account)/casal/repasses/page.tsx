import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FinanceHeader } from '@/features/finance/components/header';
import { SettlementForm, SettlementTransition } from '@/features/finance/components/settlement-forms';
import { SettlementHistory } from '@/features/finance/components/settlement-history';
import { settlementTotals } from '@/features/finance/settlement-summary';
import { loadSettlements, type SearchParams } from '@/features/finance/queries';
import { formatMoney } from '@/lib/money';

const brl = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
function totalMoney(cents: bigint) {
  return brl.formatToParts(cents / 100n).map((part) => part.type === 'fraction' ? (cents % 100n).toString().padStart(2,'0') : part.value).join('');
}

export default async function SettlementsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const data = await loadSettlements(await searchParams);
  const transfer = data.result?.transfer;
  const pending = data.settlements.find((item) => item.status === 'pending');
  const closed = Boolean(data.period?.closedAt);
  const totals = settlementTotals(data.settlements);
  const name = (id: string) => data.members.find((member) => member.userId === id)?.displayName ?? 'Membro';
  const date = (value: Date) => new Intl.DateTimeFormat('pt-BR', {dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'}).format(value);
  return (
    <div className="grid min-w-0 gap-4">
      <FinanceHeader title="Repasses do mês" description="Registre o envio e confirme o recebimento para acertar o saldo." month={data.month} path="/casal/repasses" />
      <section aria-labelledby="settlement-balance" className="grid gap-4 rounded-2xl bg-primary p-5 text-primary-foreground sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="settlement-balance" className="text-sm! text-primary-foreground!">Saldo a repassar</h2>
          {closed && <span className="rounded-full border border-current px-2 py-1 text-xs">Mês fechado</span>}
        </div>
        <strong className="text-[clamp(1.5rem,5vw,2.5rem)] font-semibold [overflow-wrap:anywhere]" data-testid="settlement-balance">{data.result ? formatMoney(transfer?.amountCents ?? 0) : 'A calcular'}</strong>
        {transfer ? <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 text-center">
          {[{id:transfer.from,label:'Envia'},{id:transfer.to,label:'Recebe'}].map((member,index) => <div key={member.id} className={`grid min-w-0 justify-items-center gap-1 ${index === 1 ? 'col-start-3 row-start-1' : 'col-start-1 row-start-1'}`}>
            <span className="grid size-11 place-items-center rounded-full border border-current text-lg font-semibold">{name(member.id).slice(0,1).toLocaleUpperCase('pt-BR')}</span>
            <strong className="[overflow-wrap:anywhere]">{name(member.id)}{member.id === data.userId ? ' (você)' : ''}</strong><span className="text-xs">{member.label}</span>
          </div>)}
          <ArrowRight size={24} className="col-start-2 row-start-1" aria-label="para" />
        </div> : <p className="text-sm text-primary-foreground!">{data.result ? 'Nenhum valor a repassar neste momento.' : 'É preciso completar o casal e cadastrar as duas rendas.'}</p>}
        <p className="text-xs text-primary-foreground!">Os repasses confirmados já foram descontados do saldo.</p>
      </section>
      <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
        <Card className="grid min-w-0 gap-2 p-4"><CheckCircle2 size={20} className="text-success" aria-hidden="true" /><span className="text-sm text-muted">Total confirmado no mês</span><strong className="text-xl [overflow-wrap:anywhere]" data-testid="settlement-confirmed">{totalMoney(totals.confirmed)}</strong></Card>
        <Card className="grid min-w-0 gap-2 p-4"><Clock size={20} className="text-warning" aria-hidden="true" /><span className="text-sm text-muted">Aguardando confirmação</span><strong className="text-xl [overflow-wrap:anywhere]" data-testid="settlement-pending">{totalMoney(totals.pending)}</strong></Card>
      </div>
      {pending ? <Card className="grid gap-3 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2>Confirmação pendente</h2><Badge variant="warning">Pendente</Badge></div>
        <strong className="text-xl">{formatMoney(pending.amountCents)}</strong>
        <p className="text-sm">{name(pending.fromUserId)} registrou um envio para {name(pending.toUserId)}.</p>
        <p className="text-sm text-muted">Este valor ainda faz parte do saldo. {pending.toUserId === data.userId ? 'Confirme se recebeu o dinheiro.' : 'Aguarde a confirmação do destinatário.'}</p>
        {!closed && <SettlementTransition month={data.month} id={pending.id} canConfirm={pending.toUserId === data.userId} amountCents={pending.amountCents} />}
      </Card> : !closed && transfer?.from === data.userId ? <Card className="grid gap-3 p-4 sm:p-6">
        <h2>Registrar repasse</h2>
        <SettlementForm key={`${data.month}:${transfer.from}:${transfer.amountCents}`} month={data.month} amountCents={transfer.amountCents} creationKey={randomUUID()} />
      </Card> : null}
      <div className="flex flex-wrap items-start gap-2 rounded-xl border border-border bg-surface p-3 text-sm"><Info size={18} className="shrink-0 text-primary" aria-hidden="true" /><p className="min-w-0 flex-1">O sistema registra repasses realizados fora da plataforma. Nenhuma transferência bancária é executada aqui.</p><Link href="/casal" className="text-link">Ver cálculo no painel</Link></div>
      <SettlementHistory key={data.month} items={data.settlements.map((item) => ({id:item.id,from:name(item.fromUserId),to:name(item.toUserId),amountCents:item.amountCents,status:item.status,createdAt:date(item.createdAt),confirmedAt:item.confirmedAt ? date(item.confirmedAt) : null}))} />
    </div>
  );
}

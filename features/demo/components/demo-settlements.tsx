'use client';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FieldLabel } from '@/components/ui/form-controls';
import { MoneyInput } from '@/features/finance/components/money-input';
import { formatMoney, parseMoney } from '@/lib/money';
import { useHydrated } from '@/lib/use-hydrated';
import { useDemo } from './demo-provider';

export function DemoSettlements() {
  const {result,members,transfers,setTransfers}=useDemo();
  const hydrated=useHydrated();
  const transfer=result.transfer;
  const pending=transfers.find(item=>item.status==='pending');
  const [amount,setAmount]=useState('');
  const [error,setError]=useState('');
  const [filter,setFilter]=useState('all');
  const name=(id:string)=>members.find(member=>member.userId===id)?.name??'Membro';
  const total=(status:string)=>Number(transfers.filter(item=>item.status===status).reduce((sum,item)=>sum+BigInt(item.amountCents),0n));
  return <div className="grid min-w-0 gap-4">
    <Card className="grid gap-4 border-transparent! bg-primary! p-5 text-primary-foreground!"><h2 className="text-primary-foreground!">Saldo a repassar</h2><strong className="transfer-value text-2xl!">{formatMoney(transfer?.amountCents??0)}</strong>{transfer&&<div className="flex items-center justify-around gap-2"><div><strong>{name(transfer.from)}</strong><p>Envia</p></div><ArrowRight/><div><strong>{name(transfer.to)}</strong><p>Recebe</p></div></div>}<p className="text-xs">Os repasses confirmados já foram descontados.</p></Card>
    <div className="grid grid-cols-2 gap-3">{[{label:'Total confirmado',value:total('confirmed')},{label:'Aguardando confirmação',value:total('pending')}].map(item=><Card key={item.label} className="grid gap-2 p-3 min-w-0"><span className="text-xs text-muted">{item.label}</span><strong className="[overflow-wrap:anywhere]">{formatMoney(item.value)}</strong></Card>)}</div>
    {pending?<Card className="grid gap-3 p-4"><h2>Confirmação pendente</h2><strong>{formatMoney(pending.amountCents)}</strong><p>{name(pending.fromUserId)} enviou para {name(pending.toUserId)} (simulação).</p><Button disabled={!hydrated} variant="primary" onClick={()=>setTransfers(items=>items.map(item=>item.id===pending.id?{...item,status:'confirmed'}:item))}>Confirmar recebimento</Button><Button onClick={()=>setTransfers(items=>items.map(item=>item.id===pending.id?{...item,status:'cancelled'}:item))}>Cancelar registro</Button></Card>:transfer&&<Card className="grid gap-3 p-4"><h2>Registrar repasse</h2><form className="grid gap-3" onSubmit={event=>{event.preventDefault();try{const cents=amount.trim()?parseMoney(amount):transfer.amountCents;if(cents<=0||cents>transfer.amountCents)throw Error();setTransfers(items=>[...items,{id:crypto.randomUUID(),fromUserId:transfer.from,toUserId:transfer.to,amountCents:cents,status:'pending'}]);setAmount('');setError('');}catch{setError('Informe um valor positivo até o saldo a repassar.');}}}><FieldLabel htmlFor="demo-transfer">Valor enviado (R$)</FieldLabel><MoneyInput id="demo-transfer" value={amount} placeholder={formatMoney(transfer.amountCents)} onChange={event=>setAmount(event.target.value)} onBlur={event=>setAmount(event.currentTarget.value)}/>{error&&<p role="alert">{error}</p>}<Button disabled={!hydrated} variant="primary" type="submit">Registrar envio realizado</Button></form></Card>}
    <Card className="grid gap-3 p-4"><h2>Histórico de repasses</h2><div className="flex flex-wrap gap-2">{[{id:'all',name:'Todos'},{id:'pending',name:'Pendentes'},{id:'confirmed',name:'Confirmados'},{id:'cancelled',name:'Cancelados'}].map(item=><Button key={item.id} aria-pressed={filter===item.id} variant={filter===item.id?'primary':'secondary'} onClick={()=>setFilter(item.id)}>{item.name}</Button>)}</div>{transfers.filter(item=>filter==='all'||item.status===filter).map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3"><span>{name(item.fromUserId)} → {name(item.toUserId)}</span><strong>{formatMoney(item.amountCents)}</strong><Badge variant={item.status==='confirmed'?'success':item.status==='pending'?'warning':'neutral'}>{item.status==='confirmed'?'Confirmado':item.status==='pending'?'Pendente':'Cancelado'}</Badge></div>)}{!transfers.some(item=>filter==='all'||item.status===filter)&&<p className="text-sm text-muted">Nenhum repasse encontrado.</p>}</Card>
    <p className="text-xs text-muted">Você simula os dois participantes. Nenhum dinheiro é transferido.</p>
  </div>;
}

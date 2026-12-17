'use client';
import { useState, useRef } from 'react';
import { Archive, Pencil, Plus, RotateCcw } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Input, FieldLabel } from '@/components/ui/form-controls';
import { filterCategories } from '@/features/finance/category-filter';
import { useHydrated } from '@/lib/use-hydrated';
import { useDemo, type DemoCategory } from './demo-provider';

export function DemoCategories() {
  const {categoryItems,setCategoryItems,saveCategory}=useDemo();
  const hydrated=useHydrated();
  const [search,setSearch]=useState('');
  const [active,setActive]=useState(true);
  const [old,setOld]=useState<string|null>(null);
  const [name,setName]=useState('');
  const [color,setColor]=useState('#2455D6');
  const [error,setError]=useState('');
  const ref=useRef<HTMLDialogElement>(null);
  const open=(item?:DemoCategory)=>{setOld(item?.name??null);setName(item?.name??'');setColor(item?.color??'#2455D6');setError('');ref.current?.showModal();};
  const visible=filterCategories(categoryItems,search,active);
  return <Card className="grid gap-4 p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2"><h2>Gerenciar categorias</h2><Button variant="primary" disabled={!hydrated} onClick={()=>open()}><Plus size={18}/>Nova categoria</Button></div>
    <div><FieldLabel htmlFor="demo-category-search">Buscar categoria</FieldLabel><Input id="demo-category-search" value={search} onChange={event=>setSearch(event.target.value)}/></div>
    <div role="group" aria-label="Situação da categoria" className="flex gap-2 flex-wrap"><Button aria-pressed={active} variant={active?'primary':'secondary'} onClick={()=>setActive(true)}>Ativas ({categoryItems.filter(item=>item.active).length})</Button><Button aria-pressed={!active} variant={!active?'primary':'secondary'} onClick={()=>setActive(false)}>Arquivadas ({categoryItems.filter(item=>!item.active).length})</Button></div>
    <ul className="divide-y divide-border">{visible.map(item=><li key={item.name} className="flex flex-wrap items-center gap-3 py-3"><span className="size-5 shrink-0 rounded-full border border-border" style={{backgroundColor:item.color}}/><div className="min-w-0 flex-1"><strong className="block [overflow-wrap:anywhere]">{item.name}</strong><Badge variant={item.active?'info':'neutral'}>{item.active?'Ativa':'Arquivada'}</Badge></div><button className="icon-button min-h-11 min-w-11" aria-label={'Editar '+item.name} onClick={()=>open(item)}><Pencil size={18}/></button><button className="icon-button min-h-11 min-w-11" aria-label={(item.active?'Arquivar ':'Reativar ')+item.name} onClick={()=>setCategoryItems(items=>items.map(row=>row.name===item.name?{...row,active:!row.active}:row))}>{item.active?<Archive size={18}/>:<RotateCcw size={18}/>}</button></li>)}</ul>
    {!visible.length&&<p className="text-sm text-muted">Nenhuma categoria encontrada.</p>}
    <Dialog ref={ref} aria-labelledby="demo-category-title"><h2 id="demo-category-title">{old===null?'Nova categoria':'Editar categoria'}</h2><form className="mt-4 grid gap-3" onSubmit={event=>{event.preventDefault();if(!name.trim())return;if(!saveCategory(old,name.trim(),color)){setError('Já existe uma categoria com esse nome.');return;}setActive(true);setSearch('');ref.current?.close();}}><FieldLabel htmlFor="demo-category-name">Nome</FieldLabel><Input id="demo-category-name" value={name} onChange={event=>setName(event.target.value)} required maxLength={40}/><FieldLabel htmlFor="demo-category-color">Cor</FieldLabel><input id="demo-category-color" type="color" value={color} onChange={event=>setColor(event.target.value)} className="h-11! w-14! p-1!"/>{error&&<p role="alert" className="text-danger">{error}</p>}<Button variant="primary" type="submit">Salvar categoria</Button><Button onClick={()=>ref.current?.close()}>Cancelar</Button></form></Dialog>
  </Card>;
}

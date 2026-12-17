'use client';

import { createContext, useContext, useState } from 'react';
import { applyTransfers } from '@/lib/settlement/apply-transfers';
import { calculate } from '@/lib/settlement/calculate';
import {
  categories,
  initialExpenses,
  initialRule,
  members as initialMembers,
  type DemoExpense,
} from '../data';

export type DemoCategory = { name: string; color: string; active: boolean };
export type DemoTransfer = { id: string; fromUserId: string; toUserId: string; amountCents: number; status: 'pending' | 'confirmed' | 'cancelled' };
const initialCategories: DemoCategory[] = categories.map((name,index)=>({name,color:['#2455D6','#D97706','#0891B2','#64748B','#94A3B8'][index]!,active:true}));

function useDemoState() {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [members, setMembers] = useState(initialMembers);
  const [rule, setRule] = useState(initialRule);
  const [notice, setNotice] = useState('');
  const [categoryItems,setCategoryItems] = useState(initialCategories);
  const [transfers,setTransfers] = useState<DemoTransfer[]>([]);
  const result = applyTransfers(calculate(members, rule, expenses), transfers.filter(item=>item.status==='confirmed'));
  function saveCategory(oldName: string | null, name: string, color: string) {
    if (categoryItems.some(item=>item.name.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR')&&item.name!==oldName)) return false;
    setCategoryItems(items=>oldName===null?[...items,{name,color,active:true}]:items.map(item=>item.name===oldName?{...item,name,color}:item));
    if(oldName!==null) setExpenses(items=>items.map(item=>item.category===oldName?{...item,category:name}:item));
    return true;
  }
  function addExpense(expense: Omit<DemoExpense, 'id'>) {
    const id = crypto.randomUUID();
    setExpenses((items) => [...items, { ...expense, id }]);
    setNotice('Despesa adicionada à demonstração. O painel foi recalculado.');
  }
  function resetDemo() {
    setExpenses(initialExpenses);
    setMembers(initialMembers);
    setRule(initialRule);
    setCategoryItems(initialCategories);
    setTransfers([]);
    setNotice('Demonstração restaurada.');
  }
  return {
    expenses,
    setExpenses,
    categoryItems,
    setCategoryItems,
    saveCategory,
    transfers,
    setTransfers,
    members,
    setMembers,
    rule,
    setRule,
    result,
    addExpense,
    notice,
    setNotice,
    resetDemo,
  };
}

const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null);
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const value = useDemoState();
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('DemoProvider ausente.');
  return context;
}

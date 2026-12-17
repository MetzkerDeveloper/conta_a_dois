'use client';

import Link from 'next/link';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { useHydrated } from '@/lib/use-hydrated';

type Filters = { category: string; status: string; search: string; payer: string; sort: string };

export function ExpenseFilters({
  filters, categories, members,
}: {
  filters: Filters;
  categories: { id: string; name: string }[];
  members: { userId: string; displayName: string }[];
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const params = useSearchParams();
  const navigationKey = params.toString();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pending, startTransition] = useTransition();
  const [expanded, setExpanded] = useState(Boolean(filters.category || filters.payer));
  const [draft, setDraft] = useState(filters);
  const [previousNavigation, setPreviousNavigation] = useState(navigationKey);
  if (previousNavigation !== navigationKey) {
    setPreviousNavigation(navigationKey);
    setDraft(filters);
    if (filters.category || filters.payer) setExpanded(true);
  }

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, [navigationKey]);

  function cancelScheduled() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }

  function apply(next: Filters) {
    cancelScheduled();
    const query = new URLSearchParams();
    for (const [key, value] of [
      ['busca', next.search.trim()], ['categoria', next.category],
      ['status', next.status], ['pagador', next.payer],
      ['ordem', next.sort === 'due' ? '' : next.sort],
    ]) {
      if (value) query.set(key!, value);
    }
    const target = query.size ? `/casal/despesas?${query}` : '/casal/despesas';
    startTransition(() => router.replace(target, { scroll: false }));
  }

  function change(key: keyof Filters, value: string) {
    const next = { ...draft, [key]: value };
    setDraft(next);
    cancelScheduled();
    timer.current = setTimeout(() => apply(next), 650);
  }

  const active = Boolean(draft.category || draft.status || draft.search || draft.payer || draft.sort !== 'due');

  return (
    <form
      method="get"
      action="/casal/despesas"
      className="mb-5 grid min-w-0 gap-3 rounded-[14px] border border-border bg-surface p-4"
      aria-busy={pending}
      onSubmit={(event) => { event.preventDefault(); apply(draft); }}
    >
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1 basis-40">
          <label className="mt-0!" htmlFor="expense-search">Buscar despesa</label>
          <div className="relative">
            <Search size={17} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
            <input id="expense-search" name="busca" type="search" value={draft.search}
              onChange={(event) => change('search', event.target.value)} disabled={!hydrated}
              placeholder="Descrição ou observações" maxLength={120} className="pl-[38px]!" />
          </div>
        </div>
        <Button type="button" disabled={!hydrated} aria-expanded={expanded} aria-controls="expense-advanced-filters"
          onClick={() => setExpanded(!expanded)}>
          <SlidersHorizontal size={16} aria-hidden="true" /> Filtros
        </Button>
      </div>
      <div className="grid min-w-0 gap-3 min-[641px]:grid-cols-2">
        <div className="min-w-0">
          <label className="mt-0!" htmlFor="status-filter">Pagamento</label>
          <select id="status-filter" name="status" value={draft.status} disabled={!hydrated}
            onChange={(event) => change('status', event.target.value)}>
            <option value="">Todas</option>
            <option value="pending">A pagar</option>
            <option value="paid">Pagas</option>
            <option value="overdue">Vencidas</option>
          </select>
        </div>
        <div className="min-w-0">
          <label className="mt-0!" htmlFor="sort-filter">Ordenar por</label>
          <select id="sort-filter" name="ordem" value={draft.sort} disabled={!hydrated}
            onChange={(event) => change('sort', event.target.value)}>
            <option value="due">Vencimento mais próximo</option>
            <option value="due-desc">Vencimento mais distante</option>
            <option value="amount-desc">Maior valor</option>
            <option value="amount-asc">Menor valor</option>
            <option value="name">Nome A–Z</option>
          </select>
        </div>
      </div>
      <div id="expense-advanced-filters" className={expanded ? 'grid min-w-0 gap-3 min-[641px]:grid-cols-2' : 'hidden'}>
        <div className="min-w-0">
          <label className="mt-0!" htmlFor="category-filter">Categoria</label>
          <select id="category-filter" name="categoria" value={draft.category} disabled={!hydrated}
            onChange={(event) => change('category', event.target.value)}>
            <option value="">Todas as categorias</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div className="min-w-0">
          <label className="mt-0!" htmlFor="payer-filter">Pagador</label>
          <select id="payer-filter" name="pagador" value={draft.payer} disabled={!hydrated}
            onChange={(event) => change('payer', event.target.value)}>
            <option value="">Todos</option>
            {members.map((member) => <option key={member.userId} value={member.userId}>{member.displayName}</option>)}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!hydrated}>Filtrar</Button>
        {active && <Link className="text-link" href="/casal/despesas" onClick={() => {
          cancelScheduled();
          setDraft({ search: '', category: '', status: '', payer: '', sort: 'due' });
        }}>Limpar filtros</Link>}
        {pending && <span role="status" className="text-xs text-muted">Atualizando despesas…</span>}
      </div>
    </form>
  );
}

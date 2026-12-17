'use client';

import Link from 'next/link';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useTransition } from 'react';
import { Button } from '@/components/ui/button';

type Filters = { category: string; status: string; search: string };

export function ExpenseFilters({
  filters,
  categories,
}: {
  filters: Filters;
  categories: { id: string; name: string }[];
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pending, startTransition] = useTransition();

  function cancelScheduled() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  function apply() {
    cancelScheduled();
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    const query = new URLSearchParams();
    for (const name of ['busca', 'categoria', 'status']) {
      const value = String(data.get(name) ?? '').trim();
      if (value) query.set(name, value);
    }
    const target = query.size ? `/casal/despesas?${query}` : '/casal/despesas';
    startTransition(() => router.replace(target, { scroll: false }));
  }

  return (
    <form
      ref={formRef}
      method="get"
      action="/casal/despesas"
      className="mb-[22px] flex flex-wrap items-end gap-3 rounded-[14px] border border-border bg-surface p-[18px]"
      aria-busy={pending}
      onChange={() => {
        cancelScheduled();
        timer.current = setTimeout(apply, 650);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
    >
      <div className="min-w-[220px] flex-[2] max-[640px]:min-w-0 max-[640px]:basis-full">
        <label className="mt-0" htmlFor="expense-search">Buscar despesa</label>
        <div className="relative">
          <Search size={17} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            key={filters.search}
            id="expense-search"
            name="busca"
            type="search"
            defaultValue={filters.search}
            placeholder="Descrição ou observações"
            maxLength={120}
            className="pl-[38px]!"
          />
        </div>
      </div>
      <div className="min-w-[120px] flex-1">
        <label className="mt-0" htmlFor="category-filter">Categoria</label>
        <select key={filters.category} id="category-filter" name="categoria" defaultValue={filters.category}>
          <option value="">Todas as categorias</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      <div className="min-w-[120px] flex-1">
        <label className="mt-0" htmlFor="status-filter">Pagamento</label>
        <select key={filters.status} id="status-filter" name="status" defaultValue={filters.status}>
          <option value="">Todos</option>
          <option value="pending">A pagar</option>
          <option value="paid">Pagas</option>
        </select>
      </div>
      <Button type="submit">Filtrar</Button>
      {!!(filters.category || filters.status || filters.search) && (
        <Link className="text-link" href="/casal/despesas" onClick={cancelScheduled}>
          Limpar filtros
        </Link>
      )}
      {pending && <span role="status" className="basis-full text-xs text-muted">Atualizando despesas…</span>}
    </form>
  );
}

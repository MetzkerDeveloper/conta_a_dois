'use client';

import { useActionState, useLayoutEffect, useRef, useState } from 'react';
import { Archive, Check, FolderOpen, Pencil, Plus, RotateCcw, Search, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Feedback } from '@/components/ui/feedback';
import { FieldLabel, FieldHint, Input } from '@/components/ui/form-controls';
import { useHydrated } from '@/lib/use-hydrated';
import { saveCategoryAction, toggleCategoryAction } from '../category-actions';
import type { MonthlyFinance } from '../service';
import { filterCategories } from '../category-filter';

type Category = MonthlyFinance['categories'][number];
type Editor = { kind: 'create' } | { kind: 'edit' | 'toggle'; category: Category };
const palette = [
  ['#2455D6', 'Azul'], ['#64748B', 'Cinza'], ['#D97706', 'Âmbar'],
  ['#0891B2', 'Ciano'], ['#B91C1C', 'Vermelho'], ['#15803D', 'Verde'],
  ['#9333EA', 'Violeta'], ['#DB2777', 'Rosa'],
] as const;

function CategoryDialog({ editor, onClose, onSaved }: {
  editor: Editor;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const category = editor.kind === 'create' ? undefined : editor.category;
  const [name, setName] = useState(category?.name ?? '');
  const [color, setColor] = useState(category?.color ?? '#2455D6');
  const toggle = editor.kind === 'toggle';
  const title = toggle ? (category?.active ? 'Arquivar categoria?' : 'Reativar categoria?') : category ? 'Editar categoria' : 'Nova categoria';
  const [state, action, pending] = useActionState(async (_: { error?: string; message?: string }, form: FormData) => {
    const result = await (toggle ? toggleCategoryAction : saveCategoryAction)({}, form);
    if (result.message) {
      onSaved(result.message);
      ref.current?.close();
    }
    return result;
  }, {});
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <Dialog ref={ref} data-finance-editor aria-labelledby="category-dialog-title" onClose={onClose}
      onCancel={(event) => { if (pending) event.preventDefault(); }}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="category-dialog-title">{title}</h2>
        <button type="button" aria-label="Fechar categoria" className="icon-button min-h-11 min-w-11" disabled={pending} onClick={() => ref.current?.close()}><X size={20} /></button>
      </div>
      <form action={action} aria-busy={pending} className="grid gap-4">
        {category && <input type="hidden" name="id" value={category.id} />}
        {toggle ? (
          <>
            <input type="hidden" name="active" value={String(!category?.active)} />
            <p><strong>{category?.name}</strong></p>
            <FieldHint>{category?.active ? 'A categoria deixará de aparecer em novos lançamentos. O histórico será preservado. Recorrências ativas precisam ser pausadas primeiro.' : 'A categoria voltará a aparecer em novos lançamentos.'}</FieldHint>
          </>
        ) : (
          <>
            <div>
              <FieldLabel htmlFor="category-name">Nome</FieldLabel>
              <Input id="category-name" name="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={40} placeholder="Ex.: Pets" disabled={pending} autoFocus />
            </div>
            <fieldset className="min-w-0 border-0 p-0">
              <legend className="mb-2 text-sm font-medium">Cores sugeridas</legend>
              <div className="flex flex-wrap gap-2">
                {palette.map(([value, label]) => (
                  <button key={value} type="button" aria-label={label} aria-pressed={color.toLowerCase() === value.toLowerCase()} disabled={pending}
                    className="grid size-11 place-items-center rounded-xl border border-border focus-visible:outline-2 focus-visible:outline-primary aria-pressed:ring-2 aria-pressed:ring-primary"
                    onClick={() => setColor(value)}>
                    <span className="grid size-7 place-items-center rounded-full" style={{ backgroundColor: value }}>
                      {color.toLowerCase() === value.toLowerCase() && <Check size={16} className="text-white drop-shadow-md" />}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="flex items-center gap-3">
              <input id="category-color" name="color" type="color" value={color} onChange={(event) => setColor(event.target.value)} disabled={pending} className="h-11! w-14! cursor-pointer rounded-lg p-1!" />
              <FieldLabel htmlFor="category-color">Cor personalizada</FieldLabel>
              <span className="ml-auto text-xs text-muted">{color.toUpperCase()}</span>
            </div>
          </>
        )}
        {state.error && <Feedback variant="error">{state.error}</Feedback>}
        <div className="flex flex-wrap justify-end gap-2 max-[640px]:flex-col-reverse">
          <Button disabled={pending} onClick={() => ref.current?.close()}>Cancelar</Button>
          <Button variant="primary" type="submit" disabled={pending}>
            {pending ? 'Salvando…' : toggle ? (category?.active ? 'Confirmar arquivamento' : 'Confirmar reativação') : category ? 'Salvar alterações' : 'Criar categoria'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  const hydrated = useHydrated();
  const [search, setSearch] = useState('');
  const [active, setActive] = useState(true);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [message, setMessage] = useState('');
  const count = categories.filter((category) => category.active).length;
  const visible = filterCategories(categories, search, active);
  const open = (value: Editor) => { setMessage(''); setEditor(value); };
  return (
    <div className="grid min-w-0 gap-4">
      <div className="page-heading">
        <div className="min-w-0">
          <p className="eyebrow">Organização financeira</p>
          <h1>Categorias</h1>
          <p className="muted">Organize seus lançamentos por tipo de despesa.</p>
        </div>
        <Button variant="primary" disabled={!hydrated} onClick={() => open({ kind: 'create' })}><Plus size={18} /> Nova categoria</Button>
      </div>
      <Card className="grid gap-4 p-4 sm:p-6">
        <div className="relative">
          <FieldLabel htmlFor="category-search" className="sr-only">Buscar categoria</FieldLabel>
          <Search size={18} className="pointer-events-none absolute top-3.5 left-3 text-muted" aria-hidden="true" />
          <Input id="category-search" type="search" placeholder="Buscar categoria..." value={search} onChange={(event) => setSearch(event.target.value)} className="pl-10!" disabled={!hydrated} />
        </div>
        <div role="group" aria-label="Situação da categoria" className="flex flex-wrap gap-2">
          <Button aria-pressed={active} variant={active ? 'primary' : 'secondary'} disabled={!hydrated} onClick={() => setActive(true)}>Ativas ({count})</Button>
          <Button aria-pressed={!active} variant={!active ? 'primary' : 'secondary'} disabled={!hydrated} onClick={() => setActive(false)}>Arquivadas ({categories.length - count})</Button>
        </div>
        <FieldHint>Arquivar preserva o histórico das despesas. Categorias ativas aparecem nos novos lançamentos.</FieldHint>
        {message && <Feedback variant="success">{message}</Feedback>}
        {visible.length === 0 ? (
          <EmptyState icon={<FolderOpen size={24} />} title={search.trim() ? 'Nenhuma categoria encontrada' : active ? 'Nenhuma categoria ativa' : 'Nenhuma categoria arquivada'} description={search.trim() ? 'Experimente outro nome ou limpe a busca.' : 'As categorias desta situação aparecerão aqui.'}>
            {search.trim() && <Button onClick={() => setSearch('')}>Limpar busca</Button>}
          </EmptyState>
        ) : (
          <ul className="m-0! list-none divide-y divide-border p-0!" aria-label="Lista de categorias">
            {visible.map((category) => (
              <li key={category.id} className="flex min-w-0 flex-wrap items-center gap-3 py-3">
                <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-background">
                  <span className="size-5 rounded-full border border-border" style={{ backgroundColor: category.color }} />
                </span>
                <div className="min-w-0 flex-1">
                  <strong className="block [overflow-wrap:anywhere]">{category.name}</strong>
                  <Badge variant={category.active ? 'info' : 'neutral'}>{category.active ? 'Ativa' : 'Arquivada'}</Badge>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button type="button" className="icon-button min-h-11 min-w-11" title="Editar" aria-label={`Editar ${category.name}`} disabled={!hydrated} onClick={() => open({ kind: 'edit', category })}><Pencil size={18} /></button>
                  <button type="button" className="icon-button min-h-11 min-w-11" title={category.active ? 'Arquivar' : 'Reativar'} aria-label={`${category.active ? 'Arquivar' : 'Reativar'} ${category.name}`} disabled={!hydrated} onClick={() => open({ kind: 'toggle', category })}>{category.active ? <Archive size={18} /> : <RotateCcw size={18} />}</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {editor && <CategoryDialog editor={editor} onClose={() => setEditor(null)} onSaved={(value) => { setMessage(value); if (editor.kind === 'create') { setActive(true); setSearch(''); } }} />}
    </div>
  );
}

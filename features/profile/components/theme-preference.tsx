'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import {
  parseTheme,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from '@/lib/theme';
import { useHydrated } from '@/lib/use-hydrated';

function subscribe(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      document.documentElement.dataset.theme = parseTheme(event.newValue);
      callback();
    }
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener('theme-preference-change', callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('theme-preference-change', callback);
  };
}
const options = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Escuro', icon: Moon },
  { value: 'system', label: 'Seguir o dispositivo', icon: Monitor },
] as const;

export function ThemePreference() {
  const hydrated = useHydrated();
  const preference = useSyncExternalStore(
    subscribe,
    () => parseTheme(document.documentElement.dataset.theme),
    () => 'system' as ThemePreference,
  );
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const CurrentIcon = options.find((option) => option.value === preference)!.icon;
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return (
    <div ref={root} className="relative shrink-0" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        setOpen(false);
        trigger.current?.focus();
      }
    }} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={trigger} type="button" disabled={!hydrated}
        aria-label="Alterar tema" title="Alterar tema" aria-expanded={open} aria-controls={panelId}
        className="grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        onClick={() => setOpen(!open)}>
        <CurrentIcon size={19} aria-hidden="true" />
      </button>
      <fieldset id={panelId} hidden={!open} disabled={!hydrated}
        className="absolute top-full right-0 z-50 mt-2 w-52 min-w-0 max-[480px]:fixed max-[480px]:top-[76px] max-[480px]:right-3 max-[480px]:mt-0 max-[480px]:max-w-[calc(100vw-24px)] rounded-xl border border-border bg-surface p-2 shadow-xl">
        <legend className="sr-only">Aparência</legend>
        <p className="px-2 py-1.5 text-xs font-semibold text-muted">Aparência</p>
        {options.map(({ value, label, icon: Icon }) => (
          <label key={value} className={`relative m-0! flex! min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 py-2 text-sm! focus-within:outline-2 focus-within:outline-primary ${preference === value ? 'bg-primary-soft text-primary!' : 'hover:bg-background'}`}>
            <input type="radio" className="absolute inset-0 m-0! h-full! w-full! cursor-pointer opacity-0" name="appearance" value={value} checked={preference === value}
              onChange={() => {
                document.documentElement.dataset.theme = value;
                setError('');
                try {
                  localStorage.setItem(THEME_STORAGE_KEY, value);
                } catch {
                  setError('Tema aplicado, mas não foi possível salvar a preferência.');
                }
                window.dispatchEvent(new Event('theme-preference-change'));
              }} />
            <Icon size={18} aria-hidden="true" className="shrink-0" />
            <span className="flex-1">{label}</span>
            {preference === value && <Check size={16} aria-hidden="true" />}
          </label>
        ))}
        {error && <p className="px-2 py-1 text-xs text-danger" role="status">{error}</p>}
      </fieldset>
    </div>
  );
}

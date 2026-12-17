'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { usePathname, useRouter } from 'next/navigation';
import { useRef, useTransition } from 'react';
import {
  House,
  ChartNoAxesCombined,
  ReceiptText,
  Wallet,
  Settings2,
  RefreshCw,
  ArrowLeftRight,
  HeartHandshake,
  Tags,
  Menu,
} from 'lucide-react';
import { InstallApp } from '@/features/pwa/install-app';
import { useHydrated } from '@/lib/use-hydrated';

const links = [
  { href: '/casal', label: 'Painel', icon: House },
  { href: '/casal/evolucao', label: 'Evolução', icon: ChartNoAxesCombined },
  { href: '/casal/despesas', label: 'Despesas', icon: ReceiptText },
  { href: '/casal/rendas', label: 'Rendas', icon: Wallet },
  { href: '/casal/repasses', label: 'Repasses', icon: ArrowLeftRight },
  { href: '/casal/ajustes', label: 'Ajustes', icon: Settings2 },
  { href: '/casal/categorias', label: 'Categorias', icon: Tags },
];
export function FinanceNavigation({ demo = false }: { demo?: boolean }) {
  const pathname = usePathname();
  const moreRef = useRef<HTMLDetailsElement>(null);
  const navigationLinks = demo ? links.map(item => ({ ...item, href: item.href === '/casal' ? '/' : item.href.slice('/casal'.length) })) : links;
  const primary = demo ? ['/', '/despesas', '/rendas', '/repasses'] : ['/casal', '/casal/despesas', '/casal/rendas', '/casal/repasses'];
  const isActive = (href: string) => (href === '/casal' || href === '/') ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  const secondary = navigationLinks.filter(({ href }) => !primary.includes(href));
  const moreActive = secondary.some(({ href }) => isActive(href));
  return (
    <aside className="finance-sidebar">
      <div className="finance-space">
        <HeartHandshake size={24} />
        <div>
          <strong>{demo ? 'Ana & Bruno' : 'Nosso espaço'}</strong>
          <small>{demo ? 'Espaço de demonstração' : 'Uma vida a dois. Tudo em dia.'}</small>
        </div>
      </div>
      <p className="eyebrow finance-nav-label">Organizar o mês</p>
      <nav className="finance-nav" aria-label="Finanças do casal">
        {navigationLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={primary.includes(href) ? undefined : 'max-[640px]:hidden!'}
            aria-current={isActive(href) ? 'page' : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
        <details
          ref={moreRef}
          className="relative min-w-0 min-[641px]:hidden"
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && moreRef.current?.open) {
              moreRef.current.open = false;
              moreRef.current.querySelector('summary')?.focus();
            }
          }}
        >
          <summary
            className={`flex min-h-11 cursor-pointer list-none flex-col items-center justify-center gap-[3px] rounded-lg px-0.5 py-[5px] text-[10px] [&::-webkit-details-marker]:hidden ${moreActive ? 'bg-primary-soft font-semibold text-primary' : 'text-muted'}`}
          >
            <Menu size={18} aria-hidden="true" />
            Mais
          </summary>
          <div className="absolute right-0 bottom-full mb-2 grid w-44 gap-1 rounded-xl border border-border bg-surface p-2 shadow-lg">
            {secondary.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex-row! justify-start! gap-2! px-3! text-xs!"
                aria-current={isActive(href) ? 'page' : undefined}
                onClick={() => { if (moreRef.current) moreRef.current.open = false; }}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
            <InstallApp compact onClick={()=>{if(moreRef.current)moreRef.current.open=false;}} />
          </div>
        </details>
      </nav>
      <div className="mb-4 hidden min-[641px]:block"><InstallApp /></div>
      <div className="finance-sidebar-note">
        <HeartHandshake size={22} />
        <strong>
          Mais parceria.
          <br />
          Menos contas na cabeça.
        </strong>
        <p>Um lugar para cuidar do que é de vocês.</p>
      </div>
    </aside>
  );
}
export function RefreshFinance() {
  const hydrated = useHydrated();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      className="button"
      aria-label={pending ? 'Atualizando…' : 'Atualizar'}
      aria-busy={pending}
      onClick={() => startTransition(() => router.refresh())}
      disabled={pending || !hydrated}
    >
      <RefreshCw size={15} className={pending ? 'spin' : undefined} />
      {pending ? 'Atualizando…' : 'Atualizar'}
    </Button>
  );
}

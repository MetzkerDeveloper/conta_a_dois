import Link from 'next/link';
import { ChartNoAxesCombined, LogIn } from 'lucide-react';
import { FinanceNavigation } from '@/features/finance/components/navigation';
import { ThemePreference } from '@/features/profile/components/theme-preference';
import { Badge } from '@/components/ui/badge';

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="account-layout">
      <a className="skip-link" href="#demo-main">Pular para o conteúdo</a>
      <header className="account-header max-[640px]:gap-2!">
        <Link href="/" aria-label="Contas a Dois" className="account-brand min-w-0">
          <span className="brand-mark shrink-0"><ChartNoAxesCombined size={22} aria-hidden="true" /></span>
          <span className="max-[480px]:hidden">contas <span className="brand-light">a dois</span></span>
        </Link>
        <div className="account-header-actions shrink-0">
          <Badge variant="info">Demo</Badge>
          <ThemePreference />
          <Link href="/login" className="button primary" aria-label="Entrar no meu espaço"><LogIn size={16} aria-hidden="true" />Entrar</Link>
        </div>
      </header>
      <main id="demo-main" tabIndex={-1} className="account-container">
        <div className="finance-area">
          <FinanceNavigation demo />
          <div className="finance-content">{children}</div>
        </div>
      </main>
      <footer className="page-footer"><Link href="/privacidade">Privacidade</Link> · Contas a Dois</footer>
    </div>
  );
}

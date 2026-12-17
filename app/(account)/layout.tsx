import Link from 'next/link';
import { getSession } from '@/lib/session';
import { isAuthConfigured } from '@/lib/auth';
import { SessionActivity } from '@/features/auth/components/session-activity';
import { ChartNoAxesCombined, UserRound } from 'lucide-react';
import { ThemePreference } from '@/features/profile/components/theme-preference';
import { SignOut } from '@/features/auth/components/sign-out';

export const dynamic = 'force-dynamic';
export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // A autorização também é feita em cada página/action; layout não é a fronteira de segurança.
  // A página do convite preserva o retorno após login, então não redirecionar aqui.
  const current = isAuthConfigured() ? await getSession() : null;
  return (
    <div className="account-layout">
      {current?.user.emailVerified && <SessionActivity expiresAt={new Date(current.session.expiresAt).toISOString()} />}
      <a className="skip-link" href="#account-main">
        Pular para o conteúdo
      </a>
      <header className="account-header max-[640px]:gap-2!">
        <Link className="account-brand min-w-0" href="/casal" aria-label="Contas a Dois">
          <span className="brand-mark shrink-0">
            <ChartNoAxesCombined size={22} />
          </span>
          <span className="max-[480px]:hidden">
            contas <span className="brand-light">a dois</span>
          </span>
        </Link>
        <div className="account-header-actions shrink-0">
          <ThemePreference />
          <Link href="/perfil" className="button secondary" aria-label="Perfil">
            <UserRound size={16} />
            <span className="max-[480px]:hidden">Perfil</span>
          </Link>
          <SignOut />
        </div>
      </header>
      <main id="account-main" tabIndex={-1} className="account-container">
        {children}
      </main>
      <footer className="page-footer">
        <Link href="/privacidade">Privacidade</Link> · Contas a Dois
      </footer>
    </div>
  );
}

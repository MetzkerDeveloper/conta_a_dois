import Link from 'next/link';
import { getSession } from '@/lib/session';
import { isRecentSession } from '@/lib/security/idle-session';
import { PasskeySettings } from '@/features/auth/components/passkey-settings';
import { InstallApp } from '@/features/pwa/install-app';
import { Database, LockKeyhole, UserRound } from 'lucide-react';
import { requireUser } from '@/features/household/queries';
import { deleteAccountAction } from '@/features/household/actions';
import { ChangePasswordForm } from '@/features/auth/components/change-password-form';

export default async function ProfilePage() {
  const user = await requireUser('/perfil');
  const current = await getSession();
  const fresh = !!current && isRecentSession(current.session.createdAt);
  return (
    <div className="mx-auto max-w-[760px] [&>.panel]:mt-6 [&_h2]:flex [&_h2]:items-center [&_h2]:gap-2.5 [&_h2+p]:mt-3">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Sua conta</p>
          <h1>Meu perfil</h1>
          <p className="muted">
            Gerencie seus dados e a segurança do seu acesso.
          </p>
        </div>
      </div>
      <Link className="text-link" href="/casal">
        Voltar para o painel
      </Link>
      <div className="mt-4"><InstallApp /></div>
      <section
        className="panel account-card"
        aria-labelledby="profile-account-title"
      >
        <h2 id="profile-account-title">
          <UserRound size={20} />
          Dados da conta
        </h2>
        <dl className="mt-6 grid gap-5 [&_dt]:mb-1 [&_dt]:text-[13px] [&_dt]:text-muted [&_dd]:[overflow-wrap:anywhere]">
          <div>
            <dt>Nome</dt>
            <dd>{user.name}</dd>
          </div>
          <div>
            <dt>E-mail</dt>
            <dd>{user.email}</dd>
          </div>
        </dl>
      </section>
      <section
        className="panel account-card"
        aria-labelledby="profile-password-title"
      >
        <h2 id="profile-password-title">
          <LockKeyhole size={20} />
          Trocar senha
        </h2>
        <p className="muted">
          Confirme sua senha atual para criar uma nova. Após a troca, os outros
          dispositivos serão desconectados.
        </p>
        <ChangePasswordForm />
      </section>
      <section className="panel account-card" aria-labelledby="profile-passkey-title">
        <h2 id="profile-passkey-title">Biometria e chaves de acesso</h2>
        <p className="muted">Use a digital, o rosto ou o desbloqueio do dispositivo. Sua senha continua disponível.</p>
        <PasskeySettings fresh={fresh} />
      </section>
      <section id="dados-privacidade" className="panel account-card scroll-mt-28" aria-labelledby="profile-data-title">
        <h2 id="profile-data-title"><Database size={20} /> Dados e privacidade</h2>
        <p className="muted">Baixe uma cópia do perfil e dos dados financeiros compartilhados do casal, incluindo rendas, despesas, repasses e fechamentos.</p>
        <Link className="button secondary mt-4" href="/api/account/export" prefetch={false}>Baixar meus dados (JSON)</Link>
        <details className="mt-6 rounded-xl border border-danger/30 p-4">
          <summary className="cursor-pointer font-semibold text-danger">Excluir conta e dados</summary>
          <p className="my-3 text-sm">A exclusão é imediata e irreversível. Ela apaga este perfil e todo o espaço financeiro compartilhado: seu par também perde acesso ao histórico e precisará criar outro casal. Baixe a cópia dos dados antes de continuar.</p>
          <form action={deleteAccountAction} className="grid gap-3">
            <label htmlFor="delete-confirmation">Para confirmar, digite <strong>EXCLUIR</strong>.</label>
            <input id="delete-confirmation" name="confirmation" autoComplete="off" required pattern="EXCLUIR" title="Digite EXCLUIR para confirmar." />
            <button className="button danger-button" type="submit">Excluir conta e dados do casal</button>
          </form>
        </details>
      </section>
    </div>
  );
}

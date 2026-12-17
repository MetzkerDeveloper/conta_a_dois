import Link from 'next/link';
import { LockKeyhole, UserRound } from 'lucide-react';
import { requireUser } from '@/features/household/queries';
import { ChangePasswordForm } from '@/features/auth/components/change-password-form';

export default async function ProfilePage() {
  const user = await requireUser('/perfil');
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
    </div>
  );
}

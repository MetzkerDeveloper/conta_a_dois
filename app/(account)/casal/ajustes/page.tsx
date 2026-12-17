import Link from 'next/link';
import { RuleForm } from '@/features/finance/components/rule-form';
import { loadSettings, type SearchParams } from '@/features/finance/queries';
import { InviteCard } from '@/features/household/components/invite-card';
import { Card } from '@/components/ui/card';
import { Database, ChevronRight } from 'lucide-react';

export default async function SettingsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const data = await loadSettings(await searchParams);
  return (
    <div className="grid min-w-0 gap-4">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Organização financeira</p>
          <h1>Ajustes do casal</h1>
          <p className="muted">Definam a divisão das despesas e quem costuma pagar as contas.</p>
        </div>
      </div>
      <RuleForm key={data.household.id} household={data.household} members={data.members} />
      {data.members.length === 1 && <InviteCard />}
      <Card className="p-4 sm:p-6">
        <Link href="/perfil#dados-privacidade" className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-primary">
          <Database size={22} className="shrink-0 text-primary" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <strong>Dados e privacidade</strong>
            <p className="text-xs text-muted">Exportação e gerenciamento da conta</p>
          </div>
          <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
        </Link>
      </Card>
      <Card className="p-4 sm:p-6">
        <h2>Demonstração</h2>
        <p className="my-2 text-sm text-muted">Experimente o sistema com dados fictícios, separados das contas reais.</p>
        <Link className="text-link" href="/">Abrir exemplo com dados fictícios</Link>
      </Card>
    </div>
  );
}

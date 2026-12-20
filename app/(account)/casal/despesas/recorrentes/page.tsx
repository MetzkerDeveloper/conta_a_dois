import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { FinanceHeader } from '@/features/finance/components/header';
import { RecurringManager } from '@/features/finance/components/recurring-manager';
import { loadRecurring, type SearchParams } from '@/features/finance/queries';

export default async function RecurringPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const data = await loadRecurring(await searchParams);
  return (
    <>
      <Link href="/casal/despesas" className="button secondary mb-4 inline-flex w-fit">
        <ArrowLeft size={17} aria-hidden="true" /> Voltar para despesas
      </Link>
      <FinanceHeader
        title="Despesas recorrentes"
        description="Organize as contas que se repetem e acompanhe seus períodos."
        month={data.month}
        path="/casal/despesas/recorrentes"
      />
      <RecurringManager
        key={data.month}
        month={data.month}
        categories={data.categories}
        templates={data.templates}
      />
    </>
  );
}

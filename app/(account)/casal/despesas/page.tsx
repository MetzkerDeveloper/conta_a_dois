import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { Feedback } from '@/components/ui/feedback';
import {
  Pencil,
  Plus,
  ReceiptText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { ExpenseFilters } from '@/features/finance/components/expense-filters';
import { FinanceHeader } from '@/features/finance/components/header';
import { QuickPayment } from '@/features/finance/components/quick-payment';
import { DeleteExpense } from '@/features/finance/components/forms';
import { loadExpenses, type SearchParams } from '@/features/finance/queries';
import { formatMoney } from '@/lib/money';
import { isOverdue } from '@/features/finance/expense-list-options';

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const data = await loadExpenses(params);
  const { category, status, search, payer, sort, page } = data.filters;
  const hasFilters = !!(category || status || search || payer);
  const pageLink = (number: number) => {
    const query = new URLSearchParams({
      pagina: String(number),
    });
    if (category) query.set('categoria', category);
    if (status) query.set('status', status);
    if (search) query.set('busca', search);
    if (payer) query.set('pagador', payer);
    if (sort !== 'due') query.set('ordem', sort);
    return `/casal/despesas?${query}`;
  };
  return (
    <>
      <FinanceHeader
        title="Despesas do mês"
        description="Registre as contas, o vencimento e quem já pagou."
        month={data.month}
        path="/casal/despesas"
      />
      <div className="finance-toolbar">
        <Link
          href="/casal/despesas/recorrentes"
          className="button secondary"
        >
          Gerenciar recorrências
        </Link>
        <span className="period-status">
          {data.filteredCount} de {data.totalCount} despesas · total do mês{' '}
          {formatMoney(data.totalCents)}
        </span>
        {!data.period?.closedAt && (
          <Link
            className="button primary w-full min-[641px]:w-auto"
            href="/casal/despesas/nova"
          >
            <Plus size={17} />
            Nova despesa
          </Link>
        )}
      </div>
      {(params.salva === '1' || params.excluida === '1') && (
        <Feedback variant="success">
          {params.excluida === '1'
            ? 'Despesa excluída. O painel foi recalculado.'
            : 'Despesa salva. O painel foi recalculado.'}
        </Feedback>
      )}
      <ExpenseFilters
        key={data.month}
        filters={{ category, status, search, payer, sort }}
        members={data.members}
        categories={data.displayCategories.map(({ id, name }) => ({ id, name }))}
      />
      {hasFilters && (
        <p className="expense-results mb-3.5 text-[13px] text-muted" role="status">
          {data.filteredCount}{' '}
          {data.filteredCount === 1
            ? 'despesa encontrada'
            : 'despesas encontradas'}{' '}
          · total filtrado {formatMoney(data.filteredCents)}
        </p>
      )}
      {Object.keys(data.paymentSuggestions).length > 0 && (
        <p className="notice">
          Sugestões de pagamento conforme o combinado do mês, considerando
          contas pagas e repasses confirmados. Distribuímos contas inteiras para
          aproximar a parte de cada um; ainda pode haver repasse. As sugestões
          são recalculadas com os lançamentos e não confirmam pagamentos.
        </p>
      )}
      {!data.period?.closedAt &&
        data.expenses.some((expense) => !expense.paidByUserId) &&
        Object.keys(data.paymentSuggestions).length === 0 && (
          <p className="notice">
            Cadastrem a renda dos dois para ver sugestões de quem pode pagar
            cada conta.{' '}
            <Link
              className="text-link"
              href="/casal/rendas"
            >
              Ver rendas
            </Link>
          </p>
        )}
      <Card className="panel real-expense-list">
        {data.expenses.length === 0 ? (
          <EmptyState
            icon={<ReceiptText size={28} />}
            title="Nenhuma despesa por aqui."
            description={
              data.totalCount
                ? 'Tente outra busca, categoria ou estado de pagamento.'
                : 'Lance a primeira conta para começar a acompanhar este mês.'
            }
          >
            {!data.totalCount && !data.period?.closedAt && (
              <Link
                className="button primary auth-submit"
                href="/casal/despesas/nova"
              >
                <Plus size={17} /> Lançar primeira despesa
              </Link>
            )}
            {data.totalCount > 0 && hasFilters && (
              <Link
                className="button secondary auth-submit"
                href="/casal/despesas"
              >
                Ver todas as despesas
              </Link>
            )}
          </EmptyState>
        ) : (
          <ul className="expense-rows">
            {data.expenses.map((expense) => (
              <li key={expense.id} data-testid="real-expense-row">
                <div className="expense-description">
                  <strong>{expense.description}</strong>
                  <small>
                    {
                      data.displayCategories.find(
                        (item) => item.id === expense.categoryId,
                      )?.name
                    }{' '}
                    · Vence em {expense.dueDate.split('-').reverse().join('/')}
                  </small>
                  {!expense.paidByUserId &&
                    data.paymentSuggestions[expense.id] && (
                      <small>
                        Sugestão:{' '}
                        {
                          data.members.find(
                            (member) =>
                              member.userId ===
                              data.paymentSuggestions[expense.id],
                          )?.displayName
                        }{' '}
                        paga esta conta
                      </small>
                    )}
                  {expense.notes && (
                    <p className="expense-note mt-1.5 text-[11px] whitespace-pre-wrap [overflow-wrap:anywhere] text-muted">{expense.notes}</p>
                  )}
                </div>
                <div className="expense-amount">
                  <strong>{formatMoney(expense.amountCents)}</strong>
                  <Badge
                    variant={expense.paidByUserId ? 'success' : isOverdue(expense.dueDate, expense.paidByUserId, data.today) ? 'danger' : 'warning'}
                    className={expense.paidByUserId ? 'paid-label' : 'pending-label'}
                  >
                    {expense.paidByUserId
                      ? `Pago por ${data.members.find((member) => member.userId === expense.paidByUserId)?.displayName}`
                      : isOverdue(expense.dueDate, expense.paidByUserId, data.today) ? 'Vencida' : 'A pagar'}
                  </Badge>
                </div>
                {!data.period?.closedAt && (
                  <div className="expense-row-actions">
                    <Link
                      className="icon-button"
                      aria-label={`Editar ${expense.description}`}
                      href={`/casal/despesas/${expense.id}/editar`}
                    >
                      <Pencil size={16} />
                    </Link>
                    <DeleteExpense expense={expense} month={data.month} />
                  </div>
                )}
                {!data.period?.closedAt && (
                  <QuickPayment
                    expense={expense}
                    month={data.month}
                    members={data.members}
                    userId={data.userId}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
      {data.filteredCount > 0 && (
        <nav className="expense-pagination mt-5 flex flex-wrap items-center justify-between gap-2.5" aria-label="Paginação de despesas">
          <p className="muted text-xs">
            Mostrando {(page - 1) * data.pageSize + 1}–
            {Math.min(page * data.pageSize, data.filteredCount)} de{' '}
            {data.filteredCount} · Página {page} de {data.pageCount}
          </p>
          <div className="flex items-center gap-2.5 max-[640px]:w-full max-[640px]:justify-between">
            {page > 1 ? (
              <Link className="button secondary" href={pageLink(page - 1)}>
                <ChevronLeft size={17} />
                Anterior
              </Link>
            ) : (
              <span className="button secondary opacity-50" aria-disabled="true">
                <ChevronLeft size={17} />
                Anterior
              </span>
            )}
            {page < data.pageCount ? (
              <Link className="button secondary" href={pageLink(page + 1)}>
                Próxima
                <ChevronRight size={17} />
              </Link>
            ) : (
              <span className="button secondary opacity-50" aria-disabled="true">
                Próxima
                <ChevronRight size={17} />
              </span>
            )}
          </div>
        </nav>
      )}
    </>
  );
}

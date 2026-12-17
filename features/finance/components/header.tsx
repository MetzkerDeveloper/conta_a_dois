import { selectCompetence } from '../competence-actions';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { monthLabel, shiftMonth } from '../month';
import { RefreshFinance } from './navigation';
import { RecurringGenerator } from './cycle-forms';

export function FinanceHeader({
  title,
  description,
  month,
  path = '/casal',
}: {
  title: string;
  description: string;
  month: string;
  path?: string;
}) {
  return (
    <>
      <RecurringGenerator key={month} month={month} />
      <div className="page-heading">
        <div>
          <p className="eyebrow">{monthLabel(month)}</p>
          <h1>{title}</h1>
          <p className="muted">{description}</p>
        </div>
        <RefreshFinance />
      </div>
      <div className="month-toolbar max-[640px]:flex-wrap">
        {month > '2000-01' && (
          <form action={selectCompetence.bind(null, path)}>
            <input type="hidden" name="month" value={shiftMonth(month, -1)} />
            <button className="icon-button" type="submit" aria-label="Mês anterior">
              <ChevronLeft size={20} />
            </button>
          </form>
        )}
        <form action={selectCompetence.bind(null, path)} className="month-form">
          <label htmlFor="selected-month" className="sr-only">
            Competência
          </label>
          <input
            key={month}
            id="selected-month"
            name="month"
            type="month"
            defaultValue={month}
            min="2000-01"
            max="2199-12"
            required
          />
          <Button className="button" type="submit">
            Ver mês
          </Button>
        </form>
        {month < '2199-12' && (
          <form action={selectCompetence.bind(null, path)}>
            <input type="hidden" name="month" value={shiftMonth(month, 1)} />
            <button className="icon-button" type="submit" aria-label="Próximo mês">
              <ChevronRight size={20} />
            </button>
          </form>
        )}
        <form action={selectCompetence.bind(null, path)} className="max-[640px]:flex max-[640px]:basis-full max-[640px]:justify-end">
          <button className="text-link min-h-11 whitespace-nowrap px-2" name="month" value="current" type="submit">
            Mês atual
          </button>
        </form>
      </div>
    </>
  );
}

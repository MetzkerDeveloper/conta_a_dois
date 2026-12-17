import type { ReactNode } from 'react';

export function EmptyState({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <div
        aria-hidden="true"
        className="grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary"
      >
        {icon}
      </div>
      <h2>{title}</h2>
      <p className="max-w-md text-sm text-muted">{description}</p>
      {children && (
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      )}
    </div>
  );
}

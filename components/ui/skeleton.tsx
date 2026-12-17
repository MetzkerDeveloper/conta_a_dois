import type { ComponentProps } from 'react';

export function Skeleton({ className = '', ...props }: ComponentProps<'div'>) {
  return <div {...props} aria-hidden="true" className={`rounded-[14px] bg-border motion-safe:animate-pulse ${className}`} />;
}

export function DashboardSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="grid min-w-0 gap-4 min-[641px]:grid-cols-2">
      <Skeleton className="min-h-[180px]" />
      <Skeleton className="min-h-[180px]" />
      <Skeleton className="min-h-[300px] min-[641px]:col-span-2" />
    </div>
  );
}

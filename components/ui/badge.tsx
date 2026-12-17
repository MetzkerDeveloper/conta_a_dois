import type { ComponentProps } from 'react';

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'info';
const variants: Record<BadgeVariant, string> = {
  neutral: 'bg-background text-muted!',
  success: 'bg-success/10 text-success!',
  warning: 'bg-warning/10 text-warning!',
  danger: 'bg-danger/10 text-danger!',
  info: 'bg-primary-soft text-primary!',
};

export function Badge({ variant = 'neutral', className = '', ...props }: ComponentProps<'span'> & { variant?: BadgeVariant }) {
  return <span {...props} className={`inline-flex max-w-full flex-wrap items-center rounded-full px-2.5 py-1 text-xs font-medium leading-tight [overflow-wrap:anywhere] ${variants[variant]} ${className}`} />;
}

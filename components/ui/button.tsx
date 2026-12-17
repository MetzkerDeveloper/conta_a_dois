import type { ComponentProps } from 'react';

type ButtonVariant = 'primary' | 'secondary';

export function buttonStyles(variant: ButtonVariant = 'secondary') {
  return [
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 py-[11px] text-xs font-semibold transition-colors motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
    variant === 'primary'
      ? 'border-transparent bg-primary text-primary-foreground hover:bg-primary-hover'
      : 'border-border bg-surface text-foreground hover:bg-primary-soft',
  ].join(' ');
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant;
};

export function Button({
  variant = 'secondary',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`${buttonStyles(variant)} ${className}`}
    />
  );
}

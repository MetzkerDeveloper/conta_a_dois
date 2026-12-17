import type { ComponentProps } from 'react';

type FeedbackProps = ComponentProps<'p'> & {
  variant?: 'info' | 'success' | 'error';
};

export function Feedback({
  variant = 'info',
  className = '',
  ...props
}: FeedbackProps) {
  const styles = {
    info: 'mb-5 rounded-lg bg-primary-soft px-4 py-3 text-primary',
    success: 'mb-5 rounded-lg bg-success/10 px-4 py-3 text-success',
    error: 'mt-2 rounded-lg bg-danger/10 px-3 py-2 text-danger',
  };
  return (
    <p
      role={variant === 'error' ? 'alert' : 'status'}
      {...props}
      className={`text-sm leading-relaxed ${styles[variant]} ${className}`}
    />
  );
}

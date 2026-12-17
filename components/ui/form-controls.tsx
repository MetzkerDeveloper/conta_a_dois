import type { ComponentProps } from 'react';

const control = 'min-h-12! w-full min-w-0 rounded-xl! border-border! bg-surface! px-3! py-2.5! text-base! text-foreground! focus-visible:outline-2! focus-visible:outline-offset-2 focus-visible:outline-primary! disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger!';

export function Input({ className = '', ...props }: ComponentProps<'input'>) {
  return <input {...props} className={`${control} ${className}`} />;
}
export function Select({ className = '', ...props }: ComponentProps<'select'>) {
  return <select {...props} className={`${control} ${className}`} />;
}
export function Textarea({ className = '', ...props }: ComponentProps<'textarea'>) {
  return <textarea {...props} className={`${control} resize-y ${className}`} />;
}
export function FieldLabel({ className = '', ...props }: ComponentProps<'label'>) {
  return <label {...props} className={`mt-0! mb-1.5! block text-sm! font-medium ${className}`} />;
}
export function FieldHint({ className = '', ...props }: ComponentProps<'p'>) {
  return <p {...props} className={`mt-1.5! text-xs! leading-relaxed text-muted ${className}`} />;
}

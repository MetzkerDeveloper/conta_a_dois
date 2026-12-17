'use client';

import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/form-controls';
import { normalizeMoneyInput } from './money-input-value';

export function MoneyInput({ onBlur, ...props }: ComponentProps<'input'>) {
  return <Input {...props} inputMode="decimal" maxLength={30} onBlur={(event) => {
    const normalized = normalizeMoneyInput(event.currentTarget.value);
    if (normalized !== event.currentTarget.value) event.currentTarget.value = normalized;
    onBlur?.(event);
  }} />;
}

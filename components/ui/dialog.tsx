'use client';

import type { ComponentProps } from 'react';

export function Dialog({ className = '', ...props }: ComponentProps<'dialog'>) {
  return (
    <dialog
      {...props}
      className={`m-auto max-h-[calc(100dvh-40px)] w-[min(520px,calc(100vw-32px))] overflow-y-auto rounded-[14px] border border-border bg-surface p-5 text-foreground shadow-xl backdrop:bg-black/50 min-[641px]:p-6 ${className}`}
    />
  );
}

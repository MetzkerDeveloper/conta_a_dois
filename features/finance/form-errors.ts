import type { ZodError } from 'zod';

export function financeFieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const name = issue.path.join('.');
    if (name && !fields[name]) fields[name] = issue.message;
  }
  return fields;
}

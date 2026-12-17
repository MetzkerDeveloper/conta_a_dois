'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Card className="grid gap-4 p-6 text-center" role="alert">
      <h1>Não foi possível abrir esta tela.</h1>
      <p>
        Tente novamente. Recarregar a página restaura os dados fictícios.
      </p>
      <Button variant="primary" onClick={reset}>
        Tentar novamente
      </Button>
    </Card>
  );
}

'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function AccountError({ reset }: { reset: () => void }) {
  return (
    <Card className="account-card" role="alert">
      <h1>Não conseguimos abrir seu espaço.</h1>
      <p className="muted">
        Não foi possível verificar o acesso ou carregar os dados agora. Tente
        novamente em instantes. Nenhuma alteração é realizada por esta tela de erro.
      </p>
      <Button variant="primary" className="auth-submit" onClick={reset}>
        Tentar novamente
      </Button>
    </Card>
  );
}

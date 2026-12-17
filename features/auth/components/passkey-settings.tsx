'use client';

import { useEffect, useState } from 'react';
import { authClient } from '@/lib/auth-client';
import { usePlatformAuthenticator } from './use-platform-authenticator';

type Key = { id: string; name?: string | null };
export function PasskeySettings({ fresh }: { fresh: boolean }) {
  const supported = usePlatformAuthenticator();
  const [keys, setKeys] = useState<Key[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  async function refresh() {
    const result = await authClient.passkey.listUserPasskeys();
    if (result.error || !result.data) throw new Error();
    setKeys(result.data);
    setLoaded(true);
  }
  useEffect(() => {
    let active = true;
    void authClient.passkey.listUserPasskeys().then((result) => {
      if (!active) return;
      if (result.error || !result.data) setError('Não foi possível consultar as chaves.');
      else { setKeys(result.data); setLoaded(true); }
    }).catch(() => { if (active) setError('Não foi possível consultar as chaves.'); });
    return () => { active = false; };
  }, []);
  return <div className="mt-4 grid gap-3">
    {loaded && keys.length === 0 && <p className="muted">Nenhuma chave cadastrada.</p>}
    {keys.map((key) => <div key={key.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3">
      <span>{key.name || 'Chave de acesso'}</span>
      <button type="button" className="button secondary" disabled={busy} onClick={async () => {
        if (!window.confirm('Remover esta chave de acesso?')) return;
        setBusy(true); setError('');
        try {
          const result = await authClient.passkey.deletePasskey({ id: key.id });
          if (result.error) throw new Error();
          await refresh();
        } catch { setError('Não foi possível remover a chave.'); }
        finally { setBusy(false); }
      }}>Remover</button>
    </div>)}
    {supported ? <>
      {!fresh && <p className="muted">Para adicionar uma chave, saia e entre novamente na sua conta.</p>}
      <label htmlFor="passkey-name">Nome da chave (opcional)</label>
      <input id="passkey-name" value={name} maxLength={60} onChange={(event) => setName(event.target.value)} />
      <button type="button" className="button primary" disabled={busy || !fresh} onClick={async () => {
        setBusy(true); setError('');
        try {
          const result = await authClient.passkey.addPasskey({ name: name.trim() || 'Meu dispositivo', authenticatorAttachment: 'platform' });
          if (result.error) throw new Error();
          setName('');
          await refresh();
        } catch { setError('Não foi possível cadastrar a chave. Entre novamente e tente outra vez.'); }
        finally { setBusy(false); }
      }}>Adicionar chave de acesso</button>
    </> : <p className="muted">Este navegador não identificou um autenticador integrado. O login por senha continua disponível.</p>}
    {error && <p className="field-error" role="alert">{error}</p>}
  </div>;
}

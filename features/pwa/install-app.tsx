'use client';
import { Download } from 'lucide-react';
import { useHydrated } from '@/lib/use-hydrated';
import { usePwa } from './pwa-provider';

export function InstallApp({compact=false,onClick}:{compact?:boolean;onClick?:()=>void}) {
  const hydrated=useHydrated();
  const {installed,openInstall}=usePwa();
  if(installed)return null;
  return <button type="button" disabled={!hydrated} className={compact?'flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-xs hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-primary':'button secondary'} onClick={()=>{onClick?.();openInstall();}}><Download size={18} aria-hidden="true"/>Instalar aplicativo</button>;
}

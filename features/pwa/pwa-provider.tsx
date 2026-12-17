'use client';

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Download, RefreshCw, WifiOff } from 'lucide-react';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{outcome: 'accepted' | 'dismissed'}> };
type PwaState = { installed: boolean; canPrompt: boolean; openInstall: () => void };
const PwaContext = createContext<PwaState>({installed:false,canPrompt:false,openInstall:()=>{}});
export const usePwa = () => useContext(PwaContext);

function subscribeNetwork(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}
function subscribeDisplay(callback: () => void) {
  const media = window.matchMedia('(display-mode: standalone)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
}
function isAppleMobile() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
const serverFalse = () => false;
const subscribeDevice = () => () => {};

function hasActiveEditor() {
  if (document.querySelector('main dialog[open], main form[aria-busy="true"]')) return true;
  for (const field of document.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('main form input, main form textarea, main form select')) {
    if (field.disabled) continue;
    if (field instanceof HTMLInputElement && ['hidden','submit','button','reset'].includes(field.type)) continue;
    if (field instanceof HTMLInputElement && ['checkbox','radio'].includes(field.type)) {
      if (field.checked !== field.defaultChecked) return true;
    } else if (field instanceof HTMLSelectElement) {
      const defaults = [...field.options].filter(option=>option.defaultSelected);
      const selected = defaults.length ? defaults : field.multiple ? [] : [...field.options].slice(0,1);
      if ([...field.selectedOptions].map(option=>option.value).join('\0') !== selected.map(option=>option.value).join('\0')) return true;
    } else if (field.value !== field.defaultValue) return true;
  }
  return false;
}

export function PwaProvider({children}:{children:React.ReactNode}) {
  const [installedEvent,setInstalledEvent]=useState(false);
  const standalone=useSyncExternalStore(subscribeDisplay,isStandalone,serverFalse);
  const installed=installedEvent||standalone;
  const [canPrompt,setCanPrompt]=useState(false);
  const offline=useSyncExternalStore(subscribeNetwork,()=>!navigator.onLine,serverFalse);
  const [waiting,setWaiting]=useState<ServiceWorker|null>(null);
  const [installOpen,setInstallOpen]=useState(false);
  const ios=useSyncExternalStore(subscribeDevice,isAppleMobile,serverFalse);
  const [updateError,setUpdateError]=useState('');
  const [updating,setUpdating]=useState(false);
  const prompt=useRef<InstallPrompt|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const approved=useRef(false);
  useEffect(()=>{
    const before=(event:Event)=>{event.preventDefault();prompt.current=event as InstallPrompt;setCanPrompt(true);};
    const onInstalled=()=>{prompt.current=null;setCanPrompt(false);setInstalledEvent(true);setInstallOpen(false);dialog.current?.close();};
    window.addEventListener('beforeinstallprompt',before);
    window.addEventListener('appinstalled',onInstalled);
    return ()=>{
      window.removeEventListener('beforeinstallprompt',before);
      window.removeEventListener('appinstalled',onInstalled);
    };
  },[]);
  useEffect(()=>{
    if(process.env.NODE_ENV!=='production'||!('serviceWorker' in navigator)||!window.isSecureContext)return;
    let active=true;
    let registration:ServiceWorkerRegistration|undefined;
    let installing:ServiceWorker|null=null;
    const inspect=()=>{if(active&&registration?.waiting&&navigator.serviceWorker.controller)setWaiting(registration.waiting);};
    const change=()=>{inspect();};
    const found=()=>{installing?.removeEventListener('statechange',change);installing=registration?.installing??null;installing?.addEventListener('statechange',change);inspect();};
    const controllerChanged=()=>{if(approved.current)window.location.reload();};
    const check=()=>{if(document.visibilityState==='visible')void registration?.update().catch(()=>{});};
    navigator.serviceWorker.addEventListener('controllerchange',controllerChanged);
    navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).then(reg=>{
      if(!active)return;
      registration=reg;inspect();reg.addEventListener('updatefound',found);found();
    }).catch(()=>{/* App remains usable online without installation. */});
    document.addEventListener('visibilitychange',check);
    return ()=>{active=false;registration?.removeEventListener('updatefound',found);installing?.removeEventListener('statechange',change);navigator.serviceWorker.removeEventListener('controllerchange',controllerChanged);document.removeEventListener('visibilitychange',check);};
  },[]);
  useEffect(()=>{if(installOpen&&!dialog.current?.open)dialog.current?.showModal();},[installOpen]);

  async function install(){
    const event=prompt.current;
    if(!event)return;
    try{await event.prompt();const choice=await event.userChoice;if(choice.outcome==='accepted'){setInstallOpen(false);dialog.current?.close();}}
    catch{/* Browser installation remains available through its menu. */}
    finally{prompt.current=null;setCanPrompt(false);}
  }
  function update(){
    if(!waiting)return;
    if(hasActiveEditor()){setUpdateError('Salve ou descarte as alterações antes de atualizar.');return;}
    if(!window.confirm('Atualizar agora? A página será recarregada. Dados fictícios e alterações ainda não salvas serão perdidos.'))return;
    approved.current=true;setUpdating(true);setUpdateError('');
    try { waiting.postMessage({type:'SKIP_WAITING'}); } catch { approved.current=false;setUpdating(false);setUpdateError('Não foi possível atualizar. Tente novamente.'); }
  }
  return <PwaContext.Provider value={{installed,canPrompt,openInstall:()=>setInstallOpen(true)}}>
    {children}
    {(offline||waiting)&&<aside className="fixed inset-x-3 bottom-[max(90px,calc(env(safe-area-inset-bottom)+80px))] z-40 mx-auto grid max-w-lg gap-2 rounded-xl border border-border bg-surface p-3 shadow-lg min-[641px]:bottom-4" aria-label="Estado do aplicativo">
      {offline&&<p role="status" className="flex items-start gap-2 text-sm"><WifiOff size={18} className="shrink-0" aria-hidden="true"/>Sem conexão. Conecte-se para consultar ou salvar dados.</p>}
      {waiting&&!offline&&<><p role="status" className="text-sm font-semibold">Nova versão disponível</p><Button variant="primary" disabled={updating} onClick={update}><RefreshCw size={16} aria-hidden="true"/>{updating?'Atualizando…':'Atualizar aplicativo'}</Button>{updateError&&<p role="alert" className="text-xs text-danger">{updateError}</p>}</>}
    </aside>}
    <Dialog ref={dialog} aria-labelledby="pwa-install-title" onClose={()=>setInstallOpen(false)} className="m-auto w-[min(440px,calc(100vw-32px))] max-h-[calc(100dvh-32px)] overflow-y-auto rounded-2xl border border-border bg-surface p-5 text-foreground shadow-xl backdrop:bg-black/50">
      <h2 id="pwa-install-title" className="mb-3 text-lg font-semibold">Instalar aplicativo</h2>
      {installed?<p>O aplicativo já está instalado neste dispositivo.</p>:<div className="grid gap-3 text-sm">
        <p>Acesse o Contas a Dois pela tela inicial, como um aplicativo. É necessária uma conexão para usar suas finanças.</p>
        {canPrompt?<Button variant="primary" onClick={()=>void install()}><Download size={18} aria-hidden="true"/>Instalar agora</Button>:ios?<><p className="font-semibold">No iPhone ou iPad</p><p>Abra este endereço no Safari, toque em Compartilhar, escolha Adicionar à Tela de Início e confirme. Se aparecer a opção Abrir como App da Web, mantenha-a ativada.</p></>:<><p className="font-semibold">No Android ou computador</p><p>Abra o menu do navegador e procure Instalar aplicativo ou Adicionar à tela inicial. Se a opção não aparecer, use um navegador compatível e acesse por HTTPS.</p></>}
      </div>}
      <Button className="mt-4 w-full" onClick={()=>dialog.current?.close()}>Fechar</Button>
    </Dialog>
  </PwaContext.Provider>;
}

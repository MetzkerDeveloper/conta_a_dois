import { expect, test } from '@playwright/test';

test('manifest e ícones permitem instalação com identidade própria', async ({request})=>{
  const response=await request.get('/manifest.webmanifest');
  expect(response.ok()).toBe(true);
  const manifest=await response.json();
  expect(manifest).toMatchObject({name:'Contas a Dois',start_url:'/casal',scope:'/',display:'standalone',lang:'pt-BR'});
  for(const size of ['192x192','512x512']){
    const icon=manifest.icons.find((item:{sizes:string;purpose:string})=>item.sizes===size&&item.purpose==='any');
    expect(icon).toBeTruthy();
    const image=await request.get(icon.src);
    expect(image.headers()['content-type']).toContain('image/png');
    const body=await image.body();
    expect(body.readUInt32BE(16)).toBe(Number(size.split('x')[0]));
    expect(body.readUInt32BE(20)).toBe(Number(size.split('x')[0]));
  }
  const worker=await request.get('/sw.js');
  expect(worker.ok()).toBe(true);
  expect(worker.headers()['cache-control']).toContain('no-store');
});

test('orienta instalação e apresenta fallback offline sem armazenar páginas privadas',async ({page,context})=>{
  await page.goto('/');
  if(await page.getByText('Mais',{exact:true}).isVisible()) await page.getByText('Mais',{exact:true}).click();
  await page.getByRole('button',{name:'Instalar aplicativo',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Instalar aplicativo'})).toBeVisible();
  await page.getByRole('dialog',{name:'Instalar aplicativo'}).getByRole('button',{name:'Fechar',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker.controller))).toBe(true);
  const cachePaths=await page.evaluate(async()=>{
    const keys=(await caches.keys()).filter(key=>key.startsWith('contas-a-dois-pwa-'));
    return (await Promise.all(keys.map(async key=>(await (await caches.open(key)).keys()).map(req=>new URL(req.url).pathname)))).flat();
  });
  expect(cachePaths).toContain('/pwa/offline.html');
  expect(cachePaths.every(path=>path.startsWith('/pwa/'))).toBe(true);
  await context.setOffline(true);
  try{
    await page.goto('/casal');
    await expect(page.getByRole('heading',{name:'Você está sem conexão'})).toBeVisible();
    await expect(page.getByText('Seus dados financeiros não são armazenados',{exact:false})).toBeVisible();
  }finally{await context.setOffline(false);}
});

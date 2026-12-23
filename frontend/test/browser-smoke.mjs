import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium }=createRequire(import.meta.url)('playwright');
const port=Number(process.env.APEX_TEST_PORT||18777);
const url='http://127.0.0.1:'+port+'/';
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore',cwd:new URL('../',import.meta.url)});
let browser;
try{
 let reached=false;
 for(let i=0;i<30;i++){try{if((await fetch(url)).ok){reached=true;break;}}catch{}await new Promise(r=>setTimeout(r,120));}
 assert.ok(reached,'servidor local não abriu');
 await mkdir('.smoke-output',{recursive:true});
 const executablePath=process.env.APEX_CHROMIUM_PATH;
 browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{})});
 const errors=[];
 for(const [name,cfg] of [['desktop',{viewport:{width:1250,height:910}}],['mobile',{viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:2,hasTouch:true}]]){
  const page=await browser.newPage(cfg);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{if(!localStorage.getItem('apex-reader.preferences'))localStorage.setItem('apex-reader.preferences',JSON.stringify({dir:'rtl',theme:'cream'}));});
  await page.goto(url);await page.getByRole('button',{name:'▥ Ler'}).waitFor();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('apex-reader.preferences')).dir),'ltr');
  assert.equal(await page.locator('body').getAttribute('data-theme'),'cream');
  await page.screenshot({path:'.smoke-output/'+name+'-biblioteca.png'});
  await page.getByRole('button',{name:/Capítulo 1 · Demonstração/}).first().click();
  assert.equal(await page.locator('figure').count(),name==='desktop'?2:1);
  if(name==='desktop')assert.ok((await page.locator('figure').nth(0).boundingBox()).x<(await page.locator('figure').nth(1).boundingBox()).x,'a primeira página LTR deve ficar à esquerda');
  await page.screenshot({path:'.smoke-output/'+name+'-leitura.png'});
  const menuButton=page.getByRole('button',{name:'Abrir menu de leitura',exact:true});
  const rail=page.locator('#panel');
  if(!await rail.isVisible()) await menuButton.click();
  await rail.getByRole('button',{name:'Configurações do leitor'}).click();
  const dialog=page.getByRole('dialog',{name:'Configurações do leitor'}); await dialog.waitFor();
  await dialog.getByRole('tab',{name:'Comportamentos'}).click();
  await dialog.getByRole('radio',{name:'Creme'}).check();
  await page.keyboard.press('Escape');
  assert.ok(!await dialog.isVisible());
  await rail.getByRole('button',{name:'Configurações do leitor'}).click();
  await dialog.getByRole('tab',{name:'Layout de página'}).click();
  await dialog.getByRole('radio',{name:/Faixa vertical/}).check();
  assert.equal(await page.locator('figure').count(),10);
  await page.screenshot({path:'.smoke-output/'+name+'-ajustes.png'});
  await page.keyboard.press('Escape');
  await rail.getByLabel('Página',{exact:true}).selectOption('leaf-07');
  assert.match(page.url(),/leaf-07\/chapter-02$/);
  await page.reload();
  assert.match(page.url(),/leaf-07\/chapter-02$/);
  assert.equal(await page.locator('body').getAttribute('data-theme'),'cream');
  // Opening an old, removed leaf must neither overwrite good progress nor silently open the cover.
  await page.goto(url+'#volume-demo/leaf-removed/chapter-01');
  await page.locator('#recovery').waitFor();
  assert.equal(await page.locator('#jump').inputValue(),'leaf-03');
  await page.goto(url);
  await page.getByRole('button',{name:/Continuar · Página 1/}).first().click();
  assert.match(page.url(),/leaf-07\/chapter-02$/);
  assert.equal(await page.locator('#jump').inputValue(),'leaf-07');
  await page.close();
 }
 assert.deepEqual(errors,[]);
 console.log('Smoke visual executado: desktop, celular, RTL, foco, menu, tema, página e recarga.');
}finally{await browser?.close();server.kill();}


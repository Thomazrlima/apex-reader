import test from 'node:test';import assert from 'node:assert/strict';
import {renderPair} from '../localization-dom.mjs';import {sha256} from '../locale-release.mjs';
const mk=(w,h)=>({style:{},naturalWidth:w,naturalHeight:h,decode:async()=>{}});
const bytes=async text=>{const data=new TextEncoder().encode(text);return {data,bytes:data.length,sha256:await sha256(data)};};
test('base, localized layer and footer load atomically; footer normalized and cached across languages',async()=>{
 const base=await bytes('base'),lang=await bytes('locale'),foot=await bytes('editorial-footer-test');
 const v={path:'media/v/base.webp',sha256:base.sha256,bytes:base.bytes,width:640,height:960};
 const overlay={path:'localization/en/leaf.webp',sha256:lang.sha256,bytes:lang.bytes,width:90,height:60,x:30,y:40,canvasWidth:640,canvasHeight:960};
 const footer={path:'media/v/footer-'+foot.sha256.slice(0,20)+'.webp',sha256:foot.sha256,bytes:foot.bytes,width:40,height:50,canvasWidth:640,canvasHeight:960,x:600,y:910,sourceSha256:base.sha256};
 const files=new Map([[v.path,base.data],[overlay.path,lang.data],[footer.path,foot.data]]);let requests=[];
 const prev=global.fetch;global.fetch=async(path,options)=>{requests.push([path,options.cache]);return new Response(files.get(path),{status:files.has(path)?200:404});};
 try{
  const a=mk(640,960),l=mk(90,60),f=mk(40,50);await renderPair(a,l,v,{status:'approved',disposition:'overlay',overlay},f,footer);
  assert.equal(a.style.visibility,'visible');assert.equal(l.style.visibility,'visible');assert.equal(f.style.visibility,'visible');
  assert.equal(f.style.left,'93.75%');assert.equal(f.style.top,910/960*100+'%');assert.equal(f.style.width,'6.25%');assert.equal(f.style.height,50/960*100+'%');assert.equal(f.style.zIndex,'1');
  // PT-BR and any locale whose page is unchanged reuse the same language-neutral layer.
  const g=mk(40,50);await renderPair(mk(640,960),null,v,{status:'approved',disposition:'unchanged'},g,footer);
  assert.equal(g.style.visibility,'visible');assert.deepEqual(requests.filter(([p])=>p===footer.path),[[footer.path,'no-store']]);
  const bad=mk(40,50), bb=mk(640,960), ll=mk(90,60);await assert.rejects(()=>renderPair(bb,ll,v,{status:'approved',disposition:'overlay',overlay},bad,{...footer,sourceSha256:'0'.repeat(64)}));assert.ok([bb,ll,bad].every(i=>i.style.visibility==='hidden'));
  const incorrect={...footer,path:'media/v/footer-invalid.webp',sha256:'1'.repeat(64)};files.set(incorrect.path,foot.data);
  const fail=mk(40,50),b2=mk(640,960);await assert.rejects(()=>renderPair(b2,null,v,{status:'approved',disposition:'unchanged'},fail,incorrect));assert.equal(b2.style.visibility,'hidden');assert.equal(fail.style.visibility,'hidden');
  const legacy=mk(640,960);await renderPair(legacy,null,v,{status:'approved',disposition:'unchanged'});assert.equal(legacy.style.visibility,'visible');
 }finally{global.fetch=prev;}
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {validMediaOrigins,resolveMediaPath} from '../media-origin.mjs';
import {verifiedFetch,sha256} from '../locale-release.mjs';
const origin='https://raw.githubusercontent.com/Thomazrlima/apex-reader/'+ 'a'.repeat(40), map={'volume-05':origin};
test('only an exact public pin for the approved volume is accepted',()=>{
 const v=[{id:'volume-05'}];assert.equal(validMediaOrigins(map,v),true);
 for(const o of [origin+'/foo',origin+'?x',origin.replace('raw.githubusercontent.com','example.com'),origin.slice(0,-40)+'main'])assert.equal(validMediaOrigins({'volume-05':o},v),false);
 assert.equal(resolveMediaPath('media/volume-05/a.webp',map),origin+'/media/volume-05/a.webp');
 assert.equal(resolveMediaPath('localization/ja-JP/volume-05-c22-p1.webp',map),origin+'/localization/ja-JP/volume-05-c22-p1.webp');
 assert.equal(resolveMediaPath('media/volume-04/a.webp',map),'media/volume-04/a.webp');
 assert.throws(()=>resolveMediaPath('media/../a.webp',map));
});
test('external fetch remains credential-free and fails closed on wrong bytes',async()=>{
 const b=new Uint8Array([1,2,3]),sha=await sha256(b);
 const path='media/volume-05/a.webp';
 const mock=async(url,options)=>{assert.equal(url,origin+'/'+path);assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');assert.equal(options.mode,'cors');return new Response(b);};
 assert.deepEqual(new Uint8Array(await verifiedFetch(path,sha,mock,100,3,map)),b);
 await assert.rejects(verifiedFetch(path,'0'.repeat(64),mock,100,3,map),/integrity/);
 await assert.rejects(verifiedFetch(path,sha,mock,100,2,map),/integrity/);
});

test('volume 6 has a separate immutable pin, without broadening allowed origins',()=>{
 const v6=origin.slice(0,-40)+'b'.repeat(40), m={...map,'volume-06':v6};
 assert.equal(validMediaOrigins(m,[{id:'volume-05'},{id:'volume-06'}]),true);
 assert.equal(validMediaOrigins(m,[{id:'volume-05'}]),false);
 assert.equal(validMediaOrigins({'volume-11':v6},[{id:'volume-11'}]),false);
 assert.equal(resolveMediaPath('media/volume-06/a.webp',m),v6+'/media/volume-06/a.webp');
 assert.equal(resolveMediaPath('localization/ja-JP/volume-06-c26-p1.webp',m),v6+'/localization/ja-JP/volume-06-c26-p1.webp');
 assert.equal(resolveMediaPath('media/volume-05/a.webp',m),origin+'/media/volume-05/a.webp');
 assert.throws(()=>resolveMediaPath('media/volume-06/a.webp',{'volume-06':v6+'/foo'}));
});

test('V7 uses an independent immutable pin and verified local lettering',()=>{
 const v7=origin.slice(0,-40)+'c'.repeat(40),m={...map,'volume-07':v7};
 assert.equal(validMediaOrigins(m,[{id:'volume-05'},{id:'volume-07'}]),true);
 assert.equal(validMediaOrigins({'volume-11':v7},[{id:'volume-11'}]),false);
 assert.equal(validMediaOrigins({'volume-07':v7+'/foo'},[{id:'volume-07'}]),false);
 assert.equal(resolveMediaPath('media/volume-07/a.webp',m),v7+'/media/volume-07/a.webp');
 for(const p of ['c31-p1','author-note','editorial','back-cover']){const x='localization/ja-JP/volume-07-local-'+p+'.webp';assert.equal(resolveMediaPath(x,m),x)}
 assert.equal(resolveMediaPath('media/volume-05/a.webp',m),origin+'/media/volume-05/a.webp');
});

test('approved volumes 8, 9 and 10 accept only exact public commit pins',()=>{
 const ids=['volume-08','volume-09','volume-10'],volumes=ids.map(id=>({id}));
 const origins=Object.fromEntries(ids.map((id,i)=>[id,origin.slice(0,-40)+String(i+1).repeat(40)]));
 assert.ok(validMediaOrigins(origins,volumes));
 for(const id of ids){
  assert.equal(resolveMediaPath('media/'+id+'/p.webp',origins),origins[id]+'/media/'+id+'/p.webp');
  for(const locale of ['en','fr','es','pt-PT','ja-JP']){
   const path='localization/'+locale+'/'+id+'-c46-p1.webp';
   assert.equal(resolveMediaPath(path,origins),origins[id]+'/'+path);
  }
  assert.equal(validMediaOrigins({[id]:origins[id]+'/foo'},volumes),false);
  assert.equal(validMediaOrigins({[id]:origins[id]},[]),false);
 }
 assert.equal(validMediaOrigins({'volume-11':origin},[{id:'volume-11'}]),false);
});

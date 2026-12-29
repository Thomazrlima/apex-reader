import test from 'node:test';
import assert from 'node:assert/strict';
import {resolveMediaPath,validMediaOrigins} from '../media-origin.mjs';
import {verifiedFetch,sha256} from '../locale-release.mjs';
const base='https://raw.githubusercontent.com/Thomazrlima/apex-reader/';
const m={'volume-05':base+'a'.repeat(40),'volume-06':base+'b'.repeat(40)};
test('V6 local overlay scope preserves immutable media and historical path',()=>{
 for(const l of ['en','fr','es','ja-JP','pt-PT']){
  const p='localization/'+l+'/volume-06-local-c27-p1.webp';
  assert.equal(resolveMediaPath(p,m),p);
  const old='localization/'+l+'/volume-06-c26-p1.webp';
  assert.equal(resolveMediaPath(old,m),m['volume-06']+'/'+old);
  const v5='localization/'+l+'/volume-05-c25-p1.webp';
  assert.equal(resolveMediaPath(v5,m),m['volume-05']+'/'+v5);
 }
 assert.equal(resolveMediaPath('media/volume-06/c27-p1.webp',m),m['volume-06']+'/media/volume-06/c27-p1.webp');
 assert.throws(()=>resolveMediaPath('localization/en/volume-06-local-c27-p1.webp',{'volume-06':'https://example.com'}));
});
test('local overlay remains byte- and SHA-verified',async()=>{
 const p='localization/en/volume-06-local-c27-p1.webp',data=new Uint8Array([1,2,3,4]),h=await sha256(data);
 const mock=(url,options)=>{assert.equal(url,p);assert.equal(options.cache,'no-store');return Promise.resolve(new Response(data));}
 assert.deepEqual(new Uint8Array(await verifiedFetch(p,h,mock,100,4,m)),data);
 await assert.rejects(verifiedFetch(p,'0'.repeat(64),mock,100,4,m),/integrity/);
 await assert.rejects(verifiedFetch(p,h,mock,100,3,m),/integrity/);
});

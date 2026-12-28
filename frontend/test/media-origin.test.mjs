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

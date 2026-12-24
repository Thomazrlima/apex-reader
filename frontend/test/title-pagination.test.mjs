import test from 'node:test';
import assert from 'node:assert/strict';
import {paginateTitleVolumes,TITLE_VOLUMES_PER_PAGE} from '../reader-model.mjs';

const volume=(ordinal,count=5)=>({id:'v'+ordinal,ordinal,chapters:Array.from({length:count},(_,i)=>({id:'v'+ordinal+'c'+(i+1),title:'Capítulo '+(i+1)}))});
const collection=n=>Array.from({length:n},(_,i)=>volume(i+1));
const ids=result=>result.groups.map(g=>g.volume.id);
const entries=result=>result.groups.flatMap(g=>g.entries.map(e=>e.n));

test('catalogue limit is two complete volumes, on all viewport sizes',()=>{
 assert.equal(TITLE_VOLUMES_PER_PAGE,2);
 for(const count of [1,2,3,5,6,12]){
  const volumes=collection(count),all=[];const total=Math.ceil(count/2);
  for(let page=1;page<=total;page++){
   const r=paginateTitleVolumes(volumes,page);
   assert.equal(r.total,total);assert.equal(r.page,page);assert.ok(r.groups.length<=2);
   assert.deepEqual(r.groups.map(g=>g.entries.length),r.groups.map(()=>5));all.push(...ids(r));
  }
  assert.deepEqual(all,volumes.map(v=>v.id));
 }
});
test('unequal volume lengths never split the volume and preserve global numbers',()=>{
 const v=[volume(3,52),volume(1,1),volume(2,7),volume(4,2)];
 const one=paginateTitleVolumes(v,1),two=paginateTitleVolumes(v,2);
 assert.deepEqual(ids(one),['v1','v2']);assert.deepEqual(entries(one),[1,2,3,4,5,6,7,8]);
 assert.deepEqual(ids(two),['v3','v4']);assert.equal(two.groups[0].entries.length,52);
 assert.equal(two.groups.at(-1).entries.at(-1).n,62);assert.deepEqual(v.map(x=>x.id),['v3','v1','v2','v4']);
});
test('descending order reverses volumes and chapters while preserving numbers and inputs',()=>{
 const v=collection(5), snapshot=JSON.stringify(v);const one=paginateTitleVolumes(v,1,false),two=paginateTitleVolumes(v,2,false),three=paginateTitleVolumes(v,3,false);
 assert.deepEqual(ids(one),['v5','v4']);assert.deepEqual(entries(one),[25,24,23,22,21,20,19,18,17,16]);
 assert.deepEqual(ids(two),['v3','v2']);assert.deepEqual(ids(three),['v1']);assert.equal(JSON.stringify(v),snapshot);
});
test('search filters first, skips empty groups and retains original global numbering',()=>{
 const v=collection(5);const match=(v,c,n)=>[2,12,23].includes(n);
 const one=paginateTitleVolumes(v,1,true,match),two=paginateTitleVolumes(v,2,true,match);
 assert.equal(one.matchedVolumes,3);assert.equal(one.total,2);assert.deepEqual(ids(one),['v1','v3']);
 assert.deepEqual(entries(one),[2,12]);assert.deepEqual(entries(two),[23]);
 assert.deepEqual(entries(paginateTitleVolumes(v,1,false,match)),[23,12]);
});
test('empty filters hide groups and stale page numbers clamp without skipping results',()=>{
 const v=collection(5);const no=paginateTitleVolumes(v,7,true,()=>false);
 assert.deepEqual(no,{page:1,total:1,matchedVolumes:0,groups:[]});
 assert.deepEqual(ids(paginateTitleVolumes(v,99)),['v5']);
 assert.deepEqual(ids(paginateTitleVolumes(v,-5)),['v1','v2']);
 assert.deepEqual(ids(paginateTitleVolumes(v,NaN)),['v1','v2']);
 assert.deepEqual(ids(paginateTitleVolumes(v,3,true,(v,c,n)=>n===7)),['v2']);
});

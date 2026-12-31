import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {groupsFor,groupAt,displayOrder,pageForGesture,validManifest} from '../reader-model.mjs';
const m=JSON.parse(fs.readFileSync(new URL('../manifest.fixture.json',import.meta.url)));const p=m.volumes[0].pages;
test('fixture and traversal guard',()=>{assert.ok(validManifest(m));const c=structuredClone(m);c.volumes[0].pages[0].variants[0].path='../x.png';assert.ok(!validManifest(c));});
test('dupla guards editorial panorama and chapter boundaries',()=>{const g=groupsFor(p,'double');assert.deepEqual(g.map(x=>x.map(y=>y.ordinal)),[[1],[2],[3,4],[5],[6],[7,8],[9],[10]]);assert.equal(groupAt(g,'leaf-04'),2);assert.deepEqual(displayOrder(g[2],'rtl').map(x=>x.ordinal),[4,3]);});
test('offset aligns each chapter without artificial blanks',()=>assert.deepEqual(groupsFor(p,'double',true).map(x=>x.map(y=>y.ordinal)),[[1],[2],[3],[4,5],[6],[7],[8,9],[10]]));
test('single long and RTL gestures',()=>{assert.equal(groupsFor(p,'single').length,10);assert.equal(groupsFor(p,'long').length,10);assert.equal(pageForGesture('rtl',80,12),1);assert.equal(pageForGesture('ltr',80,12),-1);assert.equal(pageForGesture('rtl',52,70),0);});
test('reject bad budget and duplicate ids',()=>{const c=structuredClone(m);c.volumes[0].assetBytesTotal++;assert.ok(!validManifest(c));const d=structuredClone(m);d.volumes[0].pages[1].id=d.volumes[0].pages[0].id;assert.ok(!validManifest(d));});


import {chapterTarget, volumeTarget, pageFragment, manifestRequest} from '../reader-model.mjs';
test('chapter shortcuts cross volumes without altering physical leaves',()=>{
 const [v,w]=m.volumes;
 assert.equal(chapterTarget(m.volumes,v.id,'leaf-01',1).pageId,'leaf-03');
 assert.equal(chapterTarget(m.volumes,v.id,'leaf-01',-1),null);
 assert.equal(chapterTarget(m.volumes,v.id,'leaf-05',1).pageId,'leaf-07');
 assert.equal(chapterTarget(m.volumes,v.id,'leaf-08',1).volume.id,w.id);
 assert.equal(chapterTarget(m.volumes,w.id,'leaf-03',-1).pageId,'leaf-07');
 assert.equal(chapterTarget(m.volumes,w.id,'leaf-10',1),null);
 assert.equal(volumeTarget(m.volumes,w.id,-1).id,v.id);
 assert.equal(volumeTarget(m.volumes,w.id,1),null);
 assert.equal(volumeTarget(m.volumes,'missing',1),null);
});
test('stable bookmarks and explicit local published mode',()=>{
 assert.equal(pageFragment('demo title','p/7'),'#demo%20title/p%2F7');
 assert.deepEqual(manifestRequest(''),{path:'manifest.fixture.json',mode:'fixture'});
 assert.deepEqual(manifestRequest('?edition=published'),{path:'manifest.json',mode:'published'});
 assert.deepEqual(manifestRequest('?edition=../secret'),{path:'manifest.fixture.json',mode:'fixture'});
});

import {bookmarkFor,progressStorageKey,resolveBookmark,resolveDeepLink} from '../reader-model.mjs';
test('changing release or edition storage label keeps declared stable reading identity',()=>{
 assert.equal(progressStorageKey({...m,editionId:'package-a',progressId:'apex-stable',releaseId:'fix-a'}),progressStorageKey({...m,editionId:'package-b',progressId:'apex-stable',releaseId:'fix-b'}));
 assert.equal(progressStorageKey({...m,releaseId:'another'}),progressStorageKey(m));
 assert.equal(resolveBookmark(m.volumes[0],'leaf-04').id,'leaf-04');
 assert.equal(pageFragment('volume-demo','leaf-04','chapter-01'),'#volume-demo/leaf-04/chapter-01');
});
test('old leaf resolves to chapter start and reports recovery, without mutating bookmark',()=>{
 const v=m.volumes[0], saved=Object.freeze(bookmarkFor(v.pages.find(p=>p.id==='leaf-08')));
 const result=resolveDeepLink(v,'leaf-gone','chapter-01',saved);
 assert.deepEqual([result.page.id,result.invalid],['leaf-03',true]);
 assert.equal(saved.pageId,'leaf-08');
 assert.equal(resolveDeepLink(v,'leaf-gone',null,saved).page.id,'leaf-08');
 assert.equal(resolveDeepLink(v,'leaf-gone',null,null).page.id,'leaf-03');
 assert.equal(resolveDeepLink(v,'leaf-08',null,saved).invalid,false);
 assert.equal(resolveBookmark(v,{pageId:'removed',chapterId:'chapter-02'}).id,'leaf-07');
});

import {migrateReaderPreferences,serializeReaderPreferences,stepForSide} from '../reader-model.mjs';
test('the LTR default migrates once, preserves other settings and honors subsequent RTL choice',()=>{
 const legacy={dir:'rtl',theme:'cream',zoom:'1.5'};
 const once=migrateReaderPreferences(legacy);
 assert.deepEqual(once,{dir:'ltr',theme:'cream',zoom:'1.5',directionVersion:2});
 const selected=serializeReaderPreferences({...once,dir:'rtl'});
 assert.strictEqual(migrateReaderPreferences(selected),selected);
 assert.equal(migrateReaderPreferences({}).dir,'ltr');
});
test('LTR advances to the right and on swipe left without changing page order; RTL remains available',()=>{
 const pair=groupsFor(p,'double').find(group=>group.length===2);
 assert.deepEqual(displayOrder(pair,'ltr').map(x=>x.ordinal),[3,4]);
 assert.deepEqual(displayOrder(pair,'rtl').map(x=>x.ordinal),[4,3]);
 assert.equal(stepForSide('ltr','right'),1);assert.equal(stepForSide('ltr','left'),-1);
 assert.equal(stepForSide('rtl','left'),1);assert.equal(stepForSide('rtl','right'),-1);
 assert.equal(pageForGesture('ltr',-74,9),1);assert.equal(pageForGesture('rtl',74,9),1);
});

test('manifest rejects absurd cover dimensions, area and declared bytes',()=>{
 for(const patch of [{width:Number.MAX_SAFE_INTEGER},{height:16385},{width:10001,height:10000},{bytes:0},{bytes:Number.MAX_SAFE_INTEGER}]){
  const c=structuredClone(m);Object.assign(c.volumes[0].pages[0].variants[0],patch);assert.equal(validManifest(c),false);
 }
});

import {chapterScopes,chapterScope,chapterEntry,scopedChapterTarget} from '../reader-model.mjs';
test('chapter scopes allocate physical opening and closing leaves exactly once',()=>{
 for(const v of m.volumes){
  const scopes=chapterScopes(v);
  assert.deepEqual(scopes.flatMap(s=>s.pages.map(p=>p.id)),v.pages.map(p=>p.id));
  assert.equal(new Set(scopes.flatMap(s=>s.pages.map(p=>p.id))).size,v.pages.length);
  assert.equal(scopes[0].pages[0].kind,'cover');
  assert.equal(scopes.at(-1).pages.at(-1).kind,'backcover');
 }
 const v=m.volumes[0];assert.deepEqual(chapterScopes(v).map(s=>s.pages.length),[6,4]);
 assert.equal(chapterScope(v,'leaf-01').chapter.id,'chapter-01');
 assert.equal(chapterScope(v,'leaf-10').chapter.id,'chapter-02');
 assert.equal(chapterEntry(v,'chapter-01').id,'leaf-01');assert.equal(chapterEntry(v,'chapter-02').id,'leaf-07');
});
test('scoped chapter navigation reaches opening matter and avoids re-entering current scope',()=>{
 const [v,w]=m.volumes;
 assert.equal(scopedChapterTarget(m.volumes,v.id,'leaf-01',1).pageId,'leaf-07');
 assert.equal(scopedChapterTarget(m.volumes,v.id,'leaf-01',-1),null);
 assert.equal(scopedChapterTarget(m.volumes,v.id,'leaf-10',1).pageId,'leaf-01');
 assert.equal(scopedChapterTarget(m.volumes,v.id,'leaf-10',1).volume.id,w.id);
 assert.equal(scopedChapterTarget(m.volumes,w.id,'leaf-01',-1).pageId,'leaf-07');
 assert.equal(scopedChapterTarget(m.volumes,w.id,'leaf-10',1),null);
});
test('a sole partial chapter includes both ends, spreads remain within scope',()=>{
 const v=structuredClone(m.volumes[0]);v.chapters=[v.chapters[0]];v.pages=v.pages.filter(p=>!p.chapterId||p.chapterId===v.chapters[0].id);
 const s=chapterScope(v,'leaf-10');assert.equal(s.chapter.id,'chapter-01');
 assert.equal(s.pages.length,7);assert.deepEqual(groupsFor(s.pages,'double').flat().map(p=>p.id),v.pages.map(p=>p.id));
});

import {prefetchAllowed} from '../reader-model.mjs';
test('prefetch waits for visible media and respects constrained connections',()=>{
 assert.equal(prefetchAllowed(undefined,false),false);
 assert.equal(prefetchAllowed(undefined,true),true);
 assert.equal(prefetchAllowed({saveData:true,effectiveType:'4g'},true),false);
 assert.equal(prefetchAllowed({effectiveType:'slow-2g'},true),false);
 assert.equal(prefetchAllowed({effectiveType:'2g'},true),false);
 assert.equal(prefetchAllowed({effectiveType:'3g'},true),true);
 assert.equal(prefetchAllowed({effectiveType:'4g'},false),false);
});

test('budget allows only explicit legacy 50 MB or extended 60 MB caps',()=>{
 const c=structuredClone(m);c.volumes[0].assetBudgetBytes=60_000_000;assert.ok(validManifest(c));
 for(const cap of [49_999_999,50_000_001,60_000_001]){c.volumes[0].assetBudgetBytes=cap;assert.ok(!validManifest(c));}
 c.volumes[0].assetBudgetBytes=60_000_000;c.volumes[0].assetBytesTotal=60_000_001;assert.ok(!validManifest(c));
});

test('optional editorial footer is tied to the exact base variant, bounded and counted once',()=>{
 const c=structuredClone(m),v=c.volumes[0],page=v.pages.find(p=>p.kind==='story'&&p.variants.length===1),a=page.variants[0];
 const h='a'.repeat(64);page.footer={path:'media/'+v.id+'/footer-'+h.slice(0,20)+'.webp',sha256:h,bytes:128,width:20,height:30,canvasWidth:a.width,canvasHeight:a.height,x:a.width-20,y:a.height-30,sourceSha256:a.sha256};v.assetBytesTotal+=128;
 assert.equal(validManifest(c),true);
 for(const patch of [{sourceSha256:'b'.repeat(64)},{canvasWidth:a.width+1},{x:a.width},{path:'../footer.webp'},{path:'media/'+v.id+'/footer-'+h.slice(0,19)+'.webp'},{bytes:0},{height:0},{y:-1},{unexpected:true}]){
  const bad=structuredClone(c),q=bad.volumes[0].pages.find(p=>p.footer);Object.assign(q.footer,patch);assert.equal(validManifest(bad),false,JSON.stringify(patch));
 }
 const bad=structuredClone(c);bad.volumes[0].assetBytesTotal--;assert.equal(validManifest(bad),false);
 const two=structuredClone(c),q=two.volumes[0].pages.find(p=>p.footer);q.variants.push({...q.variants[0]});assert.equal(validManifest(two),false);
 const cover=structuredClone(c),pCover=cover.volumes[0].pages.find(p=>p.kind==='cover');pCover.footer=structuredClone(page.footer);assert.equal(validManifest(cover),false);
 assert.equal(validManifest(m),true);
});

import {resolveAssetBudgetParts,baseBytesForPages} from '../reader-model.mjs';
test('chapter-part accounting remains opt-in for volumes 8 through 10 only',()=>{
 const v=structuredClone(m.volumes[0]);
 v.assetBudgetBytes=60_000_000;
 v.assetBudgetParts=chapterScopes(v).map(s=>({pageIds:s.pages.map(p=>p.id),assetBytesTotal:baseBytesForPages(s.pages)}));
 for(const id of ['volume-08','volume-09','volume-10']){
  v.id=id;assert.ok(resolveAssetBudgetParts(v));
  assert.ok(validManifest({...structuredClone(m),volumes:[v]}));
 }
 for(const id of ['volume-07','volume-11']){v.id=id;assert.equal(resolveAssetBudgetParts(v),null);}
 v.id='volume-10';v.assetBudgetBytes=80_000_000;assert.equal(resolveAssetBudgetParts(v),null);
 v.assetBudgetBytes=60_000_000;v.assetBudgetParts[0].pageIds.pop();assert.equal(resolveAssetBudgetParts(v),null);
});

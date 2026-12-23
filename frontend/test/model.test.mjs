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

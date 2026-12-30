/* Offline publication audit, never creates or approves a catalogue. */
import fs from 'node:fs';import path from 'node:path';import {validManifest,resolveAssetBudgetParts} from './reader-model.mjs';import {validateLocalization,sha256} from './locale-release.mjs';
const [dir,locale]=process.argv.slice(2);if(!dir||!locale)throw Error('usage: node audit-release.mjs DIRECTORY LOCALE');
const root=fs.realpathSync(dir);
function read(rel){const p=fs.realpathSync(path.resolve(root,rel));if(!p.startsWith(root+path.sep))throw Error('path escaped release');return fs.readFileSync(p);}
const baseRaw=read('manifest.json'),base=JSON.parse(baseRaw),baseHash=await sha256(baseRaw),catalog=JSON.parse(read('localization/catalog.json'));
if(!validManifest(base))throw Error('base manifest invalid');
if(catalog.baseManifestSha256!==baseHash)throw Error('catalog base mismatch');
const e=catalog.editions[locale];if(e?.status!=='approved'||e.path!=='localization/'+locale+'/manifest.json')throw Error('locale not approved');
const raw=read(e.path);if(await sha256(raw)!==e.sha256)throw Error('manifest hash mismatch');const release=JSON.parse(raw);if(!validateLocalization(base,baseHash,release,locale))throw Error('manifest incomplete, wrong identity or budget exceeded');
for(const [i,v] of base.volumes.entries()){
 const records=release.volumes[i].pages,baseFiles=new Map(),overlays=new Map(),footers=new Set();
 for(const p of v.pages){for(const a of p.variants)baseFiles.set(a.path,a);if(p.footer){baseFiles.set(p.footer.path,p.footer);footers.add(p.footer.path);}}
 for(const q of records)if(q.disposition==='overlay')overlays.set(q.overlay.path,q.overlay);
 let b=0,o=0;
 for(const a of baseFiles.values()){const f=read(a.path);if(f.length!==a.bytes||await sha256(f)!==a.sha256)throw Error('base mismatch '+a.path);if(footers.has(a.path)&&!f.includes(Buffer.from('VP8L')))throw Error('footer not lossless WebP');b+=f.length;}
 for(const a of overlays.values()){const f=read(a.path);if(f.length!==a.bytes||await sha256(f)!==a.sha256)throw Error('overlay mismatch '+a.path);if(a.path.endsWith('.webp')&&!f.includes(Buffer.from('VP8L')))throw Error('overlay not lossless WebP');o+=f.length;}
 if(b!==v.assetBytesTotal)throw Error('media budget mismatch '+v.id);
 if(v.assetBudgetParts!==undefined){
  const parts=resolveAssetBudgetParts(v), byId=new Map(records.map(r=>[r.id,r]));
  if(!parts)throw Error('invalid budget parts '+v.id);
  const budgets=parts.map(part=>{
   const files=new Map();
   for(const p of part.pages){const a=byId.get(p.id)?.overlay;if(a)files.set(a.path,a.bytes);}
   const overlayBytes=[...files.values()].reduce((n,size)=>n+size,0),totalBytes=part.assetBytesTotal+overlayBytes;
   if(totalBytes>v.assetBudgetBytes)throw Error('part budget mismatch '+v.id);
   return {firstPageId:part.pages[0].id,lastPageId:part.pages.at(-1).id,baseBytes:part.assetBytesTotal,overlayBytes,totalBytes,limit:v.assetBudgetBytes};
  });
  console.log(JSON.stringify({volume:v.id,locale,baseBytes:b,overlayBytes:o,totalBytes:b+o,budgetMode:'chapter-parts',leafCount:records.length,parts:budgets}));
 }else{
  const limit=v.id==='volume-07'&&v.assetBudgetBytes===130_000_000?130_000_000:['volume-06','volume-07'].includes(v.id)&&v.assetBudgetBytes===80_000_000?80_000_000:60_000_000;
  if(b+o>limit)throw Error('media budget mismatch '+v.id);
  console.log(JSON.stringify({volume:v.id,locale,baseBytes:b,overlayBytes:o,totalBytes:b+o,limit,leafCount:records.length}));
 }
}


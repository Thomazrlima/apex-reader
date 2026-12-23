/* Offline publication audit, never creates or approves a catalogue. */
import fs from 'node:fs';import path from 'node:path';import {validateLocalization,sha256} from './locale-release.mjs';
const [dir,locale]=process.argv.slice(2);if(!dir||!locale)throw Error('usage: node audit-release.mjs DIRECTORY LOCALE');
const root=fs.realpathSync(dir);
function read(rel){const p=fs.realpathSync(path.resolve(root,rel));if(!p.startsWith(root+path.sep))throw Error('path escaped release');return fs.readFileSync(p);}
const baseRaw=read('manifest.json'),base=JSON.parse(baseRaw),baseHash=await sha256(baseRaw),catalog=JSON.parse(read('localization/catalog.json'));
if(catalog.baseManifestSha256!==baseHash)throw Error('catalog base mismatch');
const e=catalog.editions[locale];if(e?.status!=='approved'||e.path!=='localization/'+locale+'/manifest.json')throw Error('locale not approved');
const raw=read(e.path);if(await sha256(raw)!==e.sha256)throw Error('manifest hash mismatch');const release=JSON.parse(raw);if(!validateLocalization(base,baseHash,release,locale))throw Error('manifest incomplete, wrong identity or budget exceeded');
for(const [i,v] of base.volumes.entries()){
 const records=release.volumes[i].pages,baseFiles=new Map(),overlays=new Map();
 for(const p of v.pages)for(const a of p.variants)baseFiles.set(a.path,a);
 for(const q of records)if(q.disposition==='overlay')overlays.set(q.overlay.path,q.overlay);
 let b=0,o=0;
 for(const a of baseFiles.values()){const f=read(a.path);if(f.length!==a.bytes||await sha256(f)!==a.sha256)throw Error('base mismatch '+a.path);b+=f.length;}
 for(const a of overlays.values()){const f=read(a.path);if(f.length!==a.bytes||await sha256(f)!==a.sha256)throw Error('overlay mismatch '+a.path);if(a.path.endsWith('.webp')&&!f.includes(Buffer.from('VP8L')))throw Error('overlay not lossless WebP');o+=f.length;}
 if(b!==v.assetBytesTotal||b+o>60_000_000)throw Error('media budget mismatch '+v.id);
 console.log(JSON.stringify({volume:v.id,locale,baseBytes:b,overlayBytes:o,totalBytes:b+o,limit:60_000_000,leafCount:records.length}));
}

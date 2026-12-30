import {resolveMediaPath} from './media-origin.mjs';
import {resolveAssetBudgetParts} from './reader-model.mjs';
import {LOCALES,DEFAULT_LOCALE,LANGUAGE_NAMES} from './i18n.mjs';
export {LOCALES,DEFAULT_LOCALE,LANGUAGE_NAMES};
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const safeId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(x);
const safePath=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_.-]+)+$/.test(x)&&!x.split('/').some(p=>p==='.'||p==='..');
const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const hashSet=xs=>[...new Set(xs)].sort();
const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<1500;
export async function sha256(buf){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',buf))].map(x=>x.toString(16).padStart(2,'0')).join('');}
export async function verifiedFetch(path,expected,fetcher=fetch,maxBytes=10_000_000,exactBytes=null,mediaOrigins=undefined){
 if(!safePath(path)||!hex(expected))throw Error('invalid verified path or hash');
 const url=resolveMediaPath(path,mediaOrigins),remote=url!==path;
 const options=remote?{cache:'default',credentials:'omit',redirect:'error',mode:'cors',referrerPolicy:'no-referrer'}:{cache:'no-store'};
 const r=await fetcher(url,options);if(!r.ok)throw Error('HTTP '+r.status);
 const a=await r.arrayBuffer();
 if(a.byteLength>maxBytes||(exactBytes!==null&&a.byteLength!==exactBytes)||await sha256(a)!==expected)throw Error('asset integrity');
 return a;
}
export function validateLocalization(base,baseSha,release,locale){
 if(!LOCALES.includes(locale)||locale===DEFAULT_LOCALE||!hex(baseSha)||release?.schemaVersion!==1||release.locale!==locale||release.status!=='approved'||release.baseManifestSha256!==baseSha||release.volumes?.length!==base.volumes.length)return false;
 try{return base.volumes.every((v,i)=>{
  const w=release.volumes[i];if(w?.id!==v.id||!text(w.title)||w.chapters?.length!==v.chapters.length||w.pages?.length!==v.pages.length)return false;
  if(!v.chapters.every((c,j)=>w.chapters[j]?.id===c.id&&text(w.chapters[j].title)))return false;
  const overlayFiles=new Map();
  const ok=v.pages.every((p,j)=>{
   const q=w.pages[j];if(q?.id!==p.id||!safeId(q.id)||!text(q.alt)||q.status!=='approved'||!Array.isArray(q.sourceHashes)||!equal(hashSet(q.sourceHashes),hashSet(p.variants.map(a=>a.sha256))))return false;
   if(q.disposition==='unchanged')return q.overlay===undefined;
   const o=q.overlay;if(q.disposition!=='overlay'||!o||!safePath(o.path)||!o.path.startsWith('localization/'+locale+'/')||!(/\.(png|webp)$/.test(o.path))||!hex(o.sha256)||!Number.isSafeInteger(o.bytes)||o.bytes<1||o.bytes>20_000_000||!Number.isSafeInteger(o.width)||!Number.isSafeInteger(o.height)||o.width<1||o.height<1||o.width*o.height>100_000_000)return false;
   // ±1 pixel rounding is allowed when source variants are resized from a native canvas.
   const cw=o.canvasWidth??o.width,ch=o.canvasHeight??o.height,x=o.x??0,y=o.y??0;if(![cw,ch,x,y].every(Number.isSafeInteger)||cw<1||ch<1||x<0||y<0||x+o.width>cw||y+o.height>ch||cw*ch>100_000_000)return false;
   if(base.mediaOrigins&&Object.hasOwn(base.mediaOrigins,v.id)&&(!o.path.startsWith('localization/'+locale+'/'+v.id+'-')||!o.path.endsWith('.webp')))return false;
   const previous=overlayFiles.get(o.path);if(previous&&(previous.sha256!==o.sha256||previous.bytes!==o.bytes))return false;overlayFiles.set(o.path,o);return p.variants.every(a=>Math.abs(cw*a.height/ch-a.width)<=1.01);
  });
  if(!ok)return false;
  if(v.assetBudgetParts!==undefined){
   const parts=resolveAssetBudgetParts(v);
   if(!parts)return false;
   const localizedById=new Map(w.pages.map(q=>[q.id,q]));
   return parts.every(part=>{
    const overlays=new Map();
    for(const p of part.pages){
     const o=localizedById.get(p.id)?.overlay;if(o)overlays.set(o.path,o.bytes);
    }
    return part.assetBytesTotal+[...overlays.values()].reduce((n,bytes)=>n+bytes,0)<=v.assetBudgetBytes;
   });
  }
  // Retain exact legacy V1–7 budget rules for all existing manifests.
  return v.assetBytesTotal+[...overlayFiles.values()].reduce((n,o)=>n+o.bytes,0)<=(v.id==='volume-07'&&v.assetBudgetBytes===130_000_000?130_000_000:['volume-06','volume-07'].includes(v.id)&&v.assetBudgetBytes===80_000_000?80_000_000:60_000_000);
 });}catch{return false;}
}
export class LocaleRelease{
 constructor(base,baseSha,fetcher=fetch){this.base=base;this.baseSha=baseSha;this.fetcher=(...args)=>fetcher(...args);this.releases=new Map();this.catalog=null;}
 async load(){
  try{const r=await this.fetcher('localization/catalog.json',{cache:'no-store'});if(!r.ok)return;const c=await r.json();if(c?.schemaVersion!==1||c.baseManifestSha256!==this.baseSha||!c.editions)return;this.catalog=c;}catch{return;}
  await Promise.all(LOCALES.filter(x=>x!==DEFAULT_LOCALE).map(async locale=>{
   try{const e=this.catalog.editions[locale];if(e?.status!=='approved'||e.path!=='localization/'+locale+'/manifest.json'||!hex(e.sha256))return;
   const raw=await verifiedFetch(e.path,e.sha256,this.fetcher,2_000_000),m=JSON.parse(new TextDecoder().decode(raw));if(validateLocalization(this.base,this.baseSha,m,locale))this.releases.set(locale,m);}catch{/* Fail closed: no locale entry. */}
  }));
 }
 available(locale){return locale===DEFAULT_LOCALE||this.releases.has(locale);}
 volume(locale,id){return this.releases.get(locale)?.volumes.find(v=>v.id===id);}
 page(locale,v,p){return this.volume(locale,v)?.pages.find(q=>q.id===p);}
}

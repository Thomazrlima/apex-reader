import {t,sourceKey,LANGUAGE_NAMES,DEFAULT_LOCALE} from './i18n.mjs';
import {verifiedFetch} from './locale-release.mjs';
import {mediaShardForPath} from './media-origin.mjs';
const neutral=new Set(['APEX','APE','X','Thomaz Lima','M','Esc','Page Up / Page Down','Home / End','日本語 (Japonês)',...Object.values(LANGUAGE_NAMES)]);
export function captureStatic(doc){
 const nodes=[],attrs=[],unmapped=new Set();
 const walk=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT);
 let n;while(n=walk.nextNode()){
  const s=n.data.trim();if(!s||!/[\p{L}]/u.test(s)||neutral.has(s)||s.startsWith('© APEX')||/^v\d{4}/.test(s)||n.parentElement?.closest('script,style,svg'))continue;
  const k=sourceKey(s);if(k)nodes.push([n,k,n.data.match(/^\s*/)[0],n.data.match(/\s*$/)[0]]);else unmapped.add(s);
 }
 for(const e of doc.querySelectorAll('[aria-label],[title],[placeholder],[alt]'))for(const a of ['aria-label','title','placeholder','alt']){
  const s=e.getAttribute(a);if(!s||neutral.has(s)||s==='Idioma: Português (Brasil)')continue;
  const k=sourceKey(s);if(k)attrs.push([e,a,k]);else unmapped.add(s);
 }
 return {unmapped:[...unmapped],apply(locale){for(const [n,k,a,b] of nodes)if(n.isConnected)n.data=a+t(locale,k)+b;for(const[e,a,k]of attrs)if(e.isConnected)e.setAttribute(a,t(locale,k));doc.documentElement.lang=locale;}};
}
// Footer paths are immutable/content-addressed. Keep only a bounded set of verified
// bytes across redraws/language changes; retry a rejected request rather than poisoning cache.
const footerCache=new Map();const MAX_FOOTERS=32,MAX_FOOTER_CACHE_BYTES=2_000_000;let cachedFooterBytes=0;
function footerBytes(o,mediaOrigins){
 const key=(mediaShardForPath(o.path,mediaOrigins)||'local')+'|'+o.path+'|'+o.sha256+'|'+o.bytes;
 if(footerCache.has(key)){const entry=footerCache.get(key);footerCache.delete(key);footerCache.set(key,entry);return entry.value;}
 const value=verifiedFetch(o.path,o.sha256,fetch,20_000_000,o.bytes,mediaOrigins);
  if(o.bytes<=MAX_FOOTER_CACHE_BYTES){
  const entry={value,bytes:o.bytes};footerCache.set(key,entry);cachedFooterBytes+=o.bytes;
  const remove=k=>{const old=footerCache.get(k);if(old){cachedFooterBytes-=old.bytes;footerCache.delete(k);}};
  while(footerCache.size>MAX_FOOTERS||cachedFooterBytes>MAX_FOOTER_CACHE_BYTES)remove(footerCache.keys().next().value);
  value.catch(()=>{if(footerCache.get(key)===entry)remove(key);});
 }return value;
}
async function decodeImage(img,path,sha,w,h,bytes,promise=null,mediaOrigins=undefined){
 const data=await (promise??verifiedFetch(path,sha,fetch,20_000_000,bytes,mediaOrigins)),url=URL.createObjectURL(new Blob([data],{type:path.endsWith('.png')?'image/png':path.endsWith('.avif')?'image/avif':path.endsWith('.jpg')?'image/jpeg':'image/webp'}));
 try{img.src=url;await img.decode();if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('dimension mismatch');}finally{URL.revokeObjectURL(url);}
}
function positionLayer(img,o){
 const cw=o.canvasWidth??o.width,ch=o.canvasHeight??o.height;
 img.style.left=((o.x??0)/cw*100)+'%';img.style.top=((o.y??0)/ch*100)+'%';
 img.style.width=(o.width/cw*100)+'%';img.style.height=(o.height/ch*100)+'%';
 img.style.right='auto';img.style.bottom='auto';
}
/** Load verified base + locale layer + editorial footer atomically. No partial page is shown. */
export async function renderPair(baseImg,layerImg,variant,record,footerImg=null,footer=null,mediaOrigins=undefined){
 const images=[baseImg,layerImg,footerImg].filter(Boolean);
 for(const image of images)image.style.visibility='hidden';
 try{
  if(!record||record.status!=='approved')throw Error('unapproved leaf');
  if(footer&&(!footerImg||footer.sourceSha256!==variant.sha256||footer.canvasWidth!==variant.width||footer.canvasHeight!==variant.height))throw Error('footer source mismatch');
  const tasks=[decodeImage(baseImg,variant.path,variant.sha256,variant.width,variant.height,variant.bytes,null,mediaOrigins)];
  if(record.disposition==='overlay'){
   if(!layerImg)throw Error('missing layer element');
   const o=record.overlay;positionLayer(layerImg,o);tasks.push(decodeImage(layerImg,o.path,o.sha256,o.width,o.height,o.bytes,null,mediaOrigins));
  }
  if(footer){
   positionLayer(footerImg,footer);
   // A distinct element after the language layer uses the same normalized coordinate system.
   footerImg.style.zIndex='1';footerImg.style.borderRadius='0';
   tasks.push(decodeImage(footerImg,footer.path,footer.sha256,footer.width,footer.height,footer.bytes,footerBytes(footer,mediaOrigins),mediaOrigins));
  }
  await Promise.all(tasks);for(const image of images)image.style.visibility='visible';
 }catch(e){for(const image of images)image.style.visibility='hidden';throw e;}
}

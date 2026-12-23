import {t,sourceKey,LANGUAGE_NAMES,DEFAULT_LOCALE} from './i18n.mjs';
import {verifiedFetch} from './locale-release.mjs';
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
async function decodeImage(img,path,sha,w,h,bytes){
 const data=await verifiedFetch(path,sha,fetch,20_000_000,bytes),url=URL.createObjectURL(new Blob([data],{type:path.endsWith('.png')?'image/png':path.endsWith('.avif')?'image/avif':path.endsWith('.jpg')?'image/jpeg':'image/webp'}));
 try{img.src=url;await img.decode();if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('dimension mismatch');}finally{URL.revokeObjectURL(url);}
}
/** Load verified base + layer as one visual unit; on failure neither is shown. */
export async function renderPair(baseImg,layerImg,variant,record){
 baseImg.style.visibility='hidden';if(layerImg)layerImg.style.visibility='hidden';
 try{
  if(!record||record.status!=='approved')throw Error('unapproved leaf');
  const tasks=[decodeImage(baseImg,variant.path,variant.sha256,variant.width,variant.height,variant.bytes)];
  if(record.disposition==='overlay'){
   if(!layerImg)throw Error('missing layer element');
   const o=record.overlay,cw=o.canvasWidth??o.width,ch=o.canvasHeight??o.height;layerImg.style.left=((o.x??0)/cw*100)+'%';layerImg.style.top=((o.y??0)/ch*100)+'%';layerImg.style.width=(o.width/cw*100)+'%';layerImg.style.height=(o.height/ch*100)+'%';layerImg.style.right='auto';layerImg.style.bottom='auto';tasks.push(decodeImage(layerImg,o.path,o.sha256,o.width,o.height,o.bytes));
  }
  await Promise.all(tasks);baseImg.style.visibility='visible';if(layerImg)layerImg.style.visibility='visible';
 }catch(e){baseImg.style.visibility='hidden';if(layerImg)layerImg.style.visibility='hidden';throw e;}
}

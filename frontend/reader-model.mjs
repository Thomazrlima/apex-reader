import {validMediaOrigins} from './media-origin.mjs';
export const sortPages=pages=>[...pages].sort((a,b)=>a.ordinal-b.ordinal);
export const canPair=p=>p.kind==='story'&&p.layout==='pairable';
export function groupsFor(pages,mode,offset=false){
 const groups=[], sorted=sortPages(pages); let prev=null, runCount=0;
 for(let i=0;i<sorted.length;){const p=sorted[i],q=sorted[i+1];if(!canPair(p)||p.chapterId!==prev)runCount=0;
 const pair=mode==='double'&&canPair(p)&&q&&canPair(q)&&p.chapterId===q.chapterId&&!(offset&&runCount===0);
 groups.push(pair?[p,q]:[p]);prev=canPair(p)?p.chapterId:null;runCount++;i+=pair?2:1;}
 return groups;
}
export const groupAt=(groups,id)=>Math.max(0,groups.findIndex(g=>g.some(x=>x.id===id)));
export const displayOrder=(group,direction)=>direction==='rtl'?[...group].reverse():[...group];
export function pageForGesture(direction,dx,dy){return Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.35?((direction==='rtl'?dx>0:dx<0)?1:-1):0}
export function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
export function writeLocal(key,obj){try{localStorage.setItem(key,JSON.stringify(obj))}catch{}}
const slug=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(s);
const unique=(xs,f)=>new Set(xs.map(f)).size===xs.length;
const pos=n=>Number.isSafeInteger(n)&&n>0;
const str=s=>typeof s==='string'&&s.length>0;
const formatBySuffix={png:'png',jpg:'jpeg',webp:'webp',avif:'avif'};
const kinds=['cover','frontmatter','story','spread','backcover'];
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
/** Editorial footer coordinates are exact native pixels of the single approved variant. */
export function validFooter(page,volumeId){
 const o=page.footer;if(o===undefined)return true;
 if(!o||page.kind!=='story'||!pos(page.displayNumber)||!Array.isArray(page.variants)||page.variants.length!==1||!page.variants[0])return false;
 const a=page.variants[0],fields=['path','sha256','bytes','width','height','canvasWidth','canvasHeight','x','y','sourceSha256'];
 if(Object.keys(o).length!==fields.length||!fields.every(k=>Object.hasOwn(o,k)))return false;
 return sha(o.sha256)&&sha(o.sourceSha256)&&o.sourceSha256===a.sha256&&
 [16,20].some(n=>o.path==='media/'+volumeId+'/footer-'+o.sha256.slice(0,n)+'.webp')&&
 pos(o.bytes)&&o.bytes<=20_000_000&&pos(o.width)&&pos(o.height)&&
 o.canvasWidth===a.width&&o.canvasHeight===a.height&&
 Number.isSafeInteger(o.x)&&Number.isSafeInteger(o.y)&&o.x>=0&&o.y>=0&&
 o.x+o.width<=o.canvasWidth&&o.y+o.height<=o.canvasHeight;
}
/** Storage accounting only: never modifies the chapter/page sequence or requests assets.
 * Legacy editions retain their existing volume ceiling. Volumes 8, 9 and 10 can opt into
 * <=60 MB contiguous parts, with each locale's overlays checked separately. */
const partOptIn=v=>['volume-08','volume-09','volume-10'].includes(v?.id)&&v.assetBudgetBytes===60_000_000;
export function baseBytesForPages(pages){
 const paths=new Map();
 for(const p of pages){
  for(const a of [...p.variants,...(p.footer?[p.footer]:[])])paths.set(a.path,a.bytes);
 }
 return [...paths.values()].reduce((n,bytes)=>n+bytes,0);
}
export function resolveAssetBudgetParts(v){
 // Undefined is the original schema; null, empty arrays, and foreign volume IDs fail closed.
 if(v.assetBudgetParts===undefined)return [{pages:sortPages(v.pages),assetBytesTotal:v.assetBytesTotal}];
 if(!partOptIn(v)||!Array.isArray(v.assetBudgetParts)||!v.assetBudgetParts.length||v.assetBudgetParts.length>v.pages.length)return null;
 const ordered=sortPages(v.pages), scopes=chapterScopes(v);
 const scopedOrder=scopes.flatMap(s=>s.pages);
 if(scopedOrder.length!==ordered.length||scopedOrder.some((p,i)=>p.id!==ordered[i].id))return null;
 const scopeOf=new Map(scopes.flatMap((s,i)=>s.pages.map(p=>[p.id,i])));
 const resolved=[];let cursor=0;
 for(const part of v.assetBudgetParts){
  if(!part||typeof part!=='object'||Array.isArray(part)||Object.keys(part).length!==2||
     !Object.hasOwn(part,'pageIds')||!Object.hasOwn(part,'assetBytesTotal')||
     !Array.isArray(part.pageIds)||!part.pageIds.length||!pos(part.assetBytesTotal)||
     part.assetBytesTotal>v.assetBudgetBytes)return null;
  const pages=ordered.slice(cursor,cursor+part.pageIds.length);
  if(pages.length!==part.pageIds.length||pages.some((p,i)=>p.id!==part.pageIds[i])||
     pages.some(p=>scopeOf.get(p.id)!==scopeOf.get(pages[0].id)))return null;
  if(baseBytesForPages(pages)!==part.assetBytesTotal)return null;
  resolved.push({pages,assetBytesTotal:part.assetBytesTotal});cursor+=pages.length;
 }
 return cursor===ordered.length?resolved:null;
}
export function validManifest(m){
 if(m?.schemaVersion!==1||!slug(m.editionId)||(m.progressId!==undefined&&!slug(m.progressId))||(m.releaseId!==undefined&&!slug(m.releaseId))||m.readingDirection!=='rtl'||!['fixture','published'].includes(m.mode)||!Array.isArray(m.volumes)||!m.volumes.length)return false;
 if(m.volumes.some(v=>!v)||!unique(m.volumes,v=>v.id)||!unique(m.volumes,v=>v.ordinal)||!validMediaOrigins(m.mediaOrigins,m.volumes))return false;
 return m.volumes.every(v=>{
  if(!slug(v.id)||!str(v.title)||v.title.length>120||!pos(v.ordinal)||!Array.isArray(v.chapters)||!Array.isArray(v.pages)||!v.pages.length||!(v.id==='volume-07'?[50_000_000,60_000_000,80_000_000,130_000_000]:v.id==='volume-06'?[50_000_000,60_000_000,80_000_000]:[50_000_000,60_000_000]).includes(v.assetBudgetBytes)||!pos(v.assetBytesTotal)||(v.assetBudgetParts===undefined&&v.assetBytesTotal>v.assetBudgetBytes))return false;
  if(v.chapters.some(c=>!c)||v.pages.some(p=>!p)||!unique(v.chapters,c=>c.id)||!unique(v.pages,p=>p.id)||!unique(v.pages,p=>p.ordinal))return false;
  const assets=new Map(), chapters=new Set(v.chapters.map(c=>c.id)), byPage=new Map(v.pages.map(p=>[p.id,p]));
  if(!v.chapters.every(c=>slug(c.id)&&str(c.title)&&c.title.length<=120&&byPage.get(c.firstPageId)?.chapterId===c.id&&byPage.get(c.lastPageId)?.chapterId===c.id&&byPage.get(c.firstPageId).ordinal<=byPage.get(c.lastPageId).ordinal))return false;
  for(const p of v.pages){
   if(!slug(p.id)||!pos(p.ordinal)||!kinds.includes(p.kind)||!['singleton','pairable'].includes(p.layout)||(p.kind!=='story'&&p.layout!=='singleton')||(['story','spread'].includes(p.kind)&&!chapters.has(p.chapterId))||(p.chapterId!==undefined&&!chapters.has(p.chapterId))||!(p.displayNumber===null||pos(p.displayNumber))||!str(p.alt)||p.alt.length>300||!Array.isArray(p.variants)||!p.variants.length)return false;
   for(const x of p.variants){
    if(!x||typeof x.path!=='string'||!/^(?:[a-z0-9][a-z0-9_-]*\/)+[a-z0-9][a-z0-9._-]*\.(?:png|jpg|webp|avif)$/.test(x.path)||x.format!==formatBySuffix[x.path.split('.').at(-1)]||!pos(x.width)||!pos(x.height)||x.width>16384||x.height>16384||x.width*x.height>100_000_000||!pos(x.bytes)||x.bytes>v.assetBudgetBytes||typeof x.sha256!=='string'||!/^[a-f0-9]{64}$/.test(x.sha256))return false;
    if(m.mediaOrigins&&Object.hasOwn(m.mediaOrigins,v.id)&&(!x.path.startsWith('media/'+v.id+'/')||!x.path.endsWith('.webp')))return false;
    const previous=assets.get(x.path);if(previous&&(previous.footer||previous.sha256!==x.sha256||previous.bytes!==x.bytes||previous.width!==x.width||previous.height!==x.height))return false;assets.set(x.path,x);
   }
   if(!validFooter(p,v.id))return false;
   if(p.footer){
    const o=p.footer,previous=assets.get(o.path);
    if(previous&&(!previous.footer||previous.sha256!==o.sha256||previous.bytes!==o.bytes||previous.width!==o.width||previous.height!==o.height))return false;
    assets.set(o.path,{...o,footer:true});
   }
  }
  return [...assets.values()].reduce((sum,a)=>sum+a.bytes,0)===v.assetBytesTotal&&resolveAssetBudgetParts(v)!==null;
 });
}


/** Resolve chapter shortcuts without altering the physical page sequence. */
export function chapterTarget(volumes,volumeId,pageId,delta){
 if(![1,-1].includes(delta))return null;
 const ordered=[...volumes].sort((a,b)=>a.ordinal-b.ordinal);
 const v=ordered.find(x=>x.id===volumeId);if(!v)return null;
 const sorted=sortPages(v.pages), page=sorted.find(x=>x.id===pageId);if(!page)return null;
 const entries=ordered.flatMap(volume=>[...volume.chapters].sort((a,b)=>{
  const order=id=>volume.pages.find(p=>p.id===id)?.ordinal??Infinity;
  return order(a.firstPageId)-order(b.firstPageId);
 }).map(chapter=>({volume,chapter,pageId:chapter.firstPageId})));
 if(page.chapterId){const current=entries.findIndex(x=>x.volume.id===v.id&&x.chapter.id===page.chapterId);return current<0?null:(entries[current+delta]??null);}
 // A cover or editorial leaf can be between chapters. Find the neighbor in natural edition order.
 const candidate=entries.filter(x=>delta>0?(x.volume.ordinal>v.ordinal||(x.volume.id===v.id&&v.pages.find(p=>p.id===x.pageId).ordinal>page.ordinal)):(x.volume.ordinal<v.ordinal||(x.volume.id===v.id&&v.pages.find(p=>p.id===x.pageId).ordinal<page.ordinal)));
 return (delta>0?candidate[0]:candidate.at(-1))??null;
}
export function volumeTarget(volumes,volumeId,delta){
 if(![1,-1].includes(delta))return null;
 const sorted=[...volumes].sort((a,b)=>a.ordinal-b.ordinal), i=sorted.findIndex(x=>x.id===volumeId);
 return i<0?null:(sorted[i+delta]??null);
}
export const pageFragment=(volumeId,pageId,chapterId)=>'#'+[volumeId,pageId,...(chapterId?[chapterId]:[])].map(encodeURIComponent).join('/');
export const progressStorageKey=m=>'apex-reader.progress.'+(m.progressId??m.editionId);
export const bookmarkFor=p=>({pageId:p.id,chapterId:p.chapterId??null});
export function resolveBookmark(volume,value){
 const b=typeof value==='string'?{pageId:value}:value;
 if(!b)return null;
 return volume.pages.find(p=>p.id===b.pageId)
  ??volume.pages.find(p=>p.id===volume.chapters.find(c=>c.id===b.chapterId)?.firstPageId)
  ??null;
}
export function resolveDeepLink(volume,pageId,chapterHint,bookmark){
 const page=volume.pages.find(p=>p.id===pageId);
 if(page)return {page,invalid:false};
 const oldChapter=typeof bookmark==='object'&&bookmark?.pageId===pageId?bookmark.chapterId:null;
 const firstFor=id=>volume.pages.find(p=>p.id===volume.chapters.find(c=>c.id===id)?.firstPageId);
 const fallback=firstFor(chapterHint)||firstFor(oldChapter)||resolveBookmark(volume,bookmark)||sortPages(volume.pages).find(p=>p.kind==='story'||p.kind==='spread')||sortPages(volume.pages)[0];
 return {page:fallback,invalid:true};
}
export const manifestRequest=search=>new URLSearchParams(search).get('edition')==='published'?{path:'manifest.json',mode:'published'}:{path:'manifest.fixture.json',mode:'fixture'};

export const READER_DIR_VERSION=2;
/** V1 stored the old RTL default even when only theme/zoom changed. */
export function migrateReaderPreferences(value){
 const saved=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
 if(saved.directionVersion===READER_DIR_VERSION)return saved;
 return {...saved,dir:'ltr',directionVersion:READER_DIR_VERSION};
}
export function serializeReaderPreferences(value){return {...value,directionVersion:READER_DIR_VERSION};}
export function stepForSide(direction,side){return (side==='right')===(direction==='ltr')?1:-1;}

/** Physical leaves belong to one chapter: opening matter to the first, closing
 * matter to the last. Any interstitial leaf belongs to the preceding chapter. */
export function chapterScopes(volume){
 const leaves=sortPages(volume.pages), chapters=[...volume.chapters].sort((a,b)=>leaves.findIndex(p=>p.id===a.firstPageId)-leaves.findIndex(p=>p.id===b.firstPageId));
 if(!chapters.length)return [{chapter:null,pages:leaves}];
 const scopes=chapters.map(chapter=>({chapter,pages:[]}));
 const byId=new Map(scopes.map(s=>[s.chapter.id,s]));
 let current=scopes[0];
 for(const leaf of leaves){
  if(leaf.chapterId&&byId.has(leaf.chapterId))current=byId.get(leaf.chapterId);
  current.pages.push(leaf);
 }
 return scopes;
}
export function chapterScope(volume,pageId){
 const scopes=chapterScopes(volume);
 return scopes.find(s=>s.pages.some(p=>p.id===pageId))??scopes[0];
}
export function chapterEntry(volume,chapterId){
 return chapterScopes(volume).find(s=>s.chapter?.id===chapterId)?.pages[0]??sortPages(volume.pages)[0];
}
export function scopedChapterTarget(volumes,volumeId,pageId,delta){
 const volume=volumes.find(v=>v.id===volumeId);if(!volume)return null;
 const scope=chapterScope(volume,pageId);
 const target=chapterTarget(volumes,volumeId,scope.chapter?.firstPageId??pageId,delta);
 return target?{...target,pageId:chapterEntry(target.volume,target.chapter.id).id}:null;
}

// Do not speculate on constrained connections or before the visible group is loaded.
export function prefetchAllowed(connection, visibleReady){
 return visibleReady===true&&!connection?.saveData&&!['slow-2g','2g'].includes(connection?.effectiveType);
}


/** The title's chapter catalogue groups whole volumes; never split one across list pages. */
export const TITLE_VOLUMES_PER_PAGE=2;
export function paginateTitleVolumes(volumes,requestedPage=1,ascending=true,matches=()=>true){
 let ordinal=0;
 const groups=[...volumes].sort((a,b)=>a.ordinal-b.ordinal).map(v=>({
  volume:v,entries:v.chapters.map(c=>({c,n:++ordinal})).filter(({c,n})=>matches(v,c,n))
 })).filter(g=>g.entries.length);
 if(!ascending){groups.reverse();for(const g of groups)g.entries.reverse();}
 const total=Math.max(1,Math.ceil(groups.length/TITLE_VOLUMES_PER_PAGE));
 const current=Number.isFinite(requestedPage)?Math.trunc(requestedPage):1;
 const page=Math.min(total,Math.max(1,current));
 return {page,total,matchedVolumes:groups.length,groups:groups.slice((page-1)*TITLE_VOLUMES_PER_PAGE,page*TITLE_VOLUMES_PER_PAGE)};
}

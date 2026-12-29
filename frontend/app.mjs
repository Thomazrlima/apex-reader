import{sortPages,groupsFor,groupAt,pageForGesture,readLocal,writeLocal,validManifest,chapterTarget,volumeTarget,pageFragment,manifestRequest,progressStorageKey,bookmarkFor,resolveBookmark,resolveDeepLink,migrateReaderPreferences,serializeReaderPreferences,stepForSide,chapterScope,chapterEntry,scopedChapterTarget,prefetchAllowed,paginateTitleVolumes}from './reader-model.mjs';
import {LOCALES,DEFAULT_LOCALE,LANGUAGE_NAMES,t,number,quantity,facts} from './i18n.mjs';
import {LocaleRelease,sha256} from './locale-release.mjs';
import {captureStatic,renderPair} from './localization-dom.mjs';
import {mediaShardForPath} from './media-origin.mjs';
let locale=DEFAULT_LOCALE,localeRelease=null;
const L=(key,args={})=>t(locale,key,args),N=n=>number(locale,n);
const staticUI=captureStatic(document);
const flags={'pt-BR':'br','pt-PT':'pt',en:'gb',fr:'fr',es:'es','ja-JP':'jp'};
const $=s=>document.querySelector(s), got=id=>document.getElementById(id), el=(tag,text,cl)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cl)n.className=cl;return n};
const uiIcon=name=>{const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use');svg.setAttribute('class','ui-icon');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');use.setAttribute('href','#ui-'+name);svg.append(use);return svg;};
const iconLabel=(node,icon,label,after=false)=>{const text=el('span',label);node.replaceChildren(...(after?[text,uiIcon(icon)]:[uiIcon(icon),text]));};
for(const img of document.querySelectorAll('[data-brand-image]')){
 const sync=()=>{const fallback=img.nextElementSibling;const ready=!!img.getAttribute('src')&&img.complete&&img.naturalWidth>0;img.hidden=!ready;if(fallback?.matches('[data-brand-fallback]'))fallback.hidden=ready;};
 img.addEventListener('load',sync);img.addEventListener('error',sync);sync();
}
const R=got('reader'), P=got('pages'), S=got('surface'), panel=got('panel'), opts=got('prefs'), mobile=matchMedia('(max-width:740px)');
const defaults={mode:mobile.matches?'single':'double',dir:'ltr',offset:false,theme:'dark',fit:'screen',zoom:'1',bar:'bottom',pin:true,header:true,motion:false,barStyle:'line',hints:true};
const choices={mode:['single','double','long','wide'],dir:['rtl','ltr'],theme:['dark','cursor','oled','slate','dracula','light','cream'],fit:['screen','width','height','native'],zoom:['1','1.25','1.5','2'],bar:['bottom','top','left','right','none'],barStyle:['line','segments','hidden']};
const pref={...defaults};const saved=readLocal('apex-reader.preferences',{})||{};
const stored=migrateReaderPreferences(saved);
if(stored!==saved)writeLocal('apex-reader.preferences',stored);
const persistPreference=name=>{
 const fresh=migrateReaderPreferences(readLocal('apex-reader.preferences',{})||{});
 const next={...defaults,...fresh,[name]:pref[name]};
 for(const k of Object.keys(defaults)){const v=next[k];if(choices[k]?.includes(v)||typeof defaults[k]==='boolean'&&typeof v==='boolean')pref[k]=v;}
 writeLocal('apex-reader.preferences',serializeReaderPreferences(pref));
};
for(const k of Object.keys(defaults)){const v=stored[k];if(choices[k]?.includes(v)||typeof defaults[k]==='boolean'&&typeof v==='boolean')pref[k]=v;}
document.body.classList.toggle('ui-motion',pref.motion);
let manifest, vol, scope, pages=[],g=[],gid=0,active,observer,routeRecovery=false,menuSource,preloads=[],prefetchWait=null,lastGesture=0,scrollGuard=0,scrollSyncTimer=0,drawVersion=0;
const readingMode=()=>R.classList.contains('mobile-immersive')?'long':pref.mode;
const key=()=>progressStorageKey(manifest);
const progress=()=>{
 const legacy='apex-reader.progress.'+manifest.editionId;
 return {...(legacy!==key()?readLocal(legacy,{}):{}),...readLocal(key(),{})};
};
const variant=p=>[...p.variants].sort((a,b)=>a.width-b.width).find(x=>x.width>=(Math.min(innerWidth,1000)*devicePixelRatio*Number(pref.zoom)/(readingMode()==='double'&&!mobile.matches?2:1)))??[...p.variants].sort((a,b)=>b.width-a.width)[0];
document.body.dataset.theme=pref.theme;
const action=(name,label)=>{const a=el('button',label);a.type='button';a.dataset.action=name;return a;};
function setURL(mode='replace'){
 const h=vol&&active?pageFragment(vol.id,active.id,active.chapterId):location.pathname+location.search;
 history[mode+'State'](null,'',h);
}
const chapterLabel=(v,c)=>localeRelease?.volume(locale,v.id)?.chapters.find(x=>x.id===c.id)?.title??c.title;
const volumeLabel=v=>localeRelease?.volume(locale,v.id)?.title??v.title;
const pageRecord=(v,p)=>localeRelease?.page(locale,v.id,p.id);
const pageAlt=(v,p)=>pageRecord(v,p)?.alt??p.alt;
const fold=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase(locale);
function refreshLanguages(){
 const panel=got('titleLanguagePanel'),trigger=got('titleLanguage');
 trigger.setAttribute('aria-label',L('languageCurrent',{language:LANGUAGE_NAMES[locale]}));
 const flag=trigger.querySelector('.title-flag');if(flag)flag.className='chapter-language title-flag flag-'+flags[locale];
 for(const b of panel.querySelectorAll('button[lang]')){
  const code=b.lang==='ja'?'ja-JP':b.lang;b.lang=code;b.dataset.action='title-language-select';b.dataset.locale=code;
  b.disabled=code!==DEFAULT_LOCALE&&(!localeRelease?.available(code)||staticUI.unmapped.length>0);
  if(code===locale)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
  const small=b.querySelector('small');small.textContent=L(b.disabled?'preparing':'available');small.lang=locale;
 }
}
function selectLocale(code,{persist=true,refresh=true}={}){
 if(!LOCALES.includes(code)||(code!==DEFAULT_LOCALE&&(!localeRelease?.available(code)||staticUI.unmapped.length)))return false;
 locale=code;staticUI.apply(code);refreshLanguages();got('titleFeedback').textContent='';got('titleCopyFallback').hidden=true;
 const aboutLanguage=got('title-pane-about')?.querySelector('.work-facts dd');if(aboutLanguage)aboutLanguage.textContent=LANGUAGE_NAMES[locale];
 const synopsis=got('synopsisToggle');if(synopsis)iconLabel(synopsis,synopsis.getAttribute('aria-expanded')==='true'?'up':'down',L(synopsis.getAttribute('aria-expanded')==='true'?'less':'more'));
 if(persist)writeLocal('apex-reader.locale',code);
 const u=new URL(location.href);if(code===DEFAULT_LOCALE)u.searchParams.delete('lang');else u.searchParams.set('lang',code);history.replaceState(null,'',u);
 if(refresh&&manifest){if(R.hidden){library();syncDrawerTheme();}else draw(true,false);}
 return true;
}
let titleAscending=true,titlePage=1;
const titleSelection=()=>readLocal('apex-reader.title-favorite',false);
function syncTitleBookmark(){
 const b=got('titleBookmark'), saved=!!titleSelection();b.setAttribute('aria-pressed',String(saved));b.title=saved?L('unsave'):L('save');b.setAttribute('aria-label',b.title);
}
const titleDrawer=got('titleDrawer');
function syncDrawerTheme(){
 const names={dark:L('dark'),cursor:L('cursor'),oled:L('oled'),slate:L('slate'),dracula:L('dracula'),light:L('light'),cream:L('cream')};
 got('titleThemeCurrent').textContent=names[pref.theme];
 for(const button of got('titleThemes').querySelectorAll('[data-theme-choice]'))button.setAttribute('aria-pressed',String(button.dataset.themeChoice===pref.theme));
}
function titleDrawerView(themes,focus=true){
 got('titleMenu').hidden=themes;got('titleThemes').hidden=!themes;got('titleDrawerBack').hidden=!themes;
 got('titleDrawerHeading').textContent=themes?L('theme'):L('menu');syncDrawerTheme();
 if(focus)(themes?got('titleThemes').querySelector('[aria-pressed=true]'):got('titleThemeOpen'))?.focus();
}
function titleMenu(show,restoreFocus=false){
 const trigger=$('[data-action=title-menu]');
 if(show&&!titleDrawer.open){
  titleDrawerView(false,false);titleDrawer.showModal();trigger.setAttribute('aria-expanded','true');
  titleDrawer.querySelector('[data-action=title-menu-close]')?.focus();
 }else if(!show&&titleDrawer.open){titleDrawer.close();trigger.setAttribute('aria-expanded','false');if(restoreFocus)trigger.focus();}
}
titleDrawer.addEventListener('cancel',e=>{
 e.preventDefault();if(!got('titleThemes').hidden)titleDrawerView(false);else titleMenu(false,true);
});
titleDrawer.addEventListener('click',e=>{
 if(e.target!==titleDrawer)return;const r=titleDrawer.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)titleMenu(false,true);
});
function titleLanguage(show,restoreFocus=false){
 const panel=got('titleLanguagePanel'),b=got('titleLanguage');panel.hidden=!show;b.setAttribute('aria-expanded',String(show));
 if(show)panel.querySelector('button')?.focus();else if(restoreFocus)b.focus();
}
function titleFeedback(message){got('titleFeedback').textContent=message;}
async function copyTitle(){
 titleMenu(false,true);got('titleCopyFallback').hidden=true;
 if(location.protocol==='file:'){titleFeedback(L('offlineTitleLink'));return;}
 const link=location.href.split('#')[0];
 try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(link);titleFeedback(L('titleCopied'));}
 catch{const input=got('titleCopyFallback');input.hidden=false;input.value=link;input.focus();input.select();titleFeedback(L('titleSelectCopy'));}
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;if(!got('titleLanguagePanel').hidden){e.preventDefault();titleLanguage(false,true);}
});
document.addEventListener('focusin',e=>{
 if(!got('titleLanguagePanel').hidden&&!e.target.closest('#titleLanguagePanel,#titleLanguage'))titleLanguage(false);
});
window.addEventListener('storage',e=>{if(e.key==='apex-reader.title-favorite')syncTitleBookmark();});

function titleTab(id,focus=false){
 if(titleDrawer.open)titleMenu(false);
 if(id==='covers'&&!manifest)return;
 for(const b of got('titleTabs').querySelectorAll('[role=tab]')){
  const selected=b.dataset.tabTarget===id;
  b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;
  got(b.getAttribute('aria-controls')).hidden=!selected;
  if(selected&&focus)b.focus();
 }
}
got('titleTabs').addEventListener('keydown',e=>{
 const tabs=[...got('titleTabs').querySelectorAll('[role=tab]:not(:disabled)')],i=tabs.indexOf(document.activeElement);
 const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:e.key==='ArrowLeft'?i-1:e.key==='ArrowRight'?i+1:null;
 if(i<0||next===null)return;e.preventDefault();titleTab(tabs[(next+tabs.length)%tabs.length].dataset.tabTarget,true);
});
function refreshResume(){
 const state=progress(),ordered=[...manifest.volumes].sort((a,b)=>a.ordinal-b.ordinal);
 const latest=ordered.find(v=>v.id===readLocal(key()+'.last-volume','')&&resolveBookmark(v,state[v.id]))??ordered.find(v=>resolveBookmark(v,state[v.id]))??ordered[0];
 const resume=resolveBookmark(latest,state[latest.id]), current=sortPages(latest.pages);
 const read=got('titleRead');read.dataset.volume=latest.id;read.dataset.page=resume?.id??current[0].id;iconLabel(read,'book',resume?L('resume',{page:label(resume)}):L('read'));
}
function library(){
 stopPrefetch();observer?.disconnect();stopLocalizedObservers();clearTimeout(scrollSyncTimer);drawVersion++;R.hidden=true;got('library').hidden=false;got('notice').textContent='';
 const ordered=[...manifest.volumes].sort((a,b)=>a.ordinal-b.ordinal);refreshResume();
 const cover=ordered[0].pages.find(x=>x.kind==='cover')??sortPages(ordered[0].pages)[0];
 const publishedCounts=ordered.reduce((n,v)=>n+v.chapters.length,0),leafCounts=ordered.reduce((n,v)=>n+v.pages.length,0);
 got('titleFacts').textContent=facts(locale,{volumes:ordered.length,chapters:publishedCounts,leaves:leafCounts});
 renderCover(got('titleCover'),ordered[0],cover);
 // The approved cover is shared by all current editions. Keep the decorative backdrop
 // for an explicitly unchanged translation; never show original lettering for an overlay cover.
 const coverRecord=pageRecord(ordered[0],cover),backdrop=got('titleBackdrop');
 const sharedCover=locale===DEFAULT_LOCALE||(coverRecord?.status==='approved'&&coverRecord.disposition==='unchanged');
 backdrop.hidden=!sharedCover;
 if(sharedCover){const asset=variant(cover),source=asset.path;if(mediaShardForPath(source,manifest.mediaOrigins)){void renderPair(backdrop,null,asset,{status:'approved',disposition:'unchanged'},null,null,manifest.mediaOrigins).catch(()=>{backdrop.hidden=true;});}else{backdrop.style.visibility='';if(backdrop.getAttribute('src')!==source)backdrop.src=source;}}else backdrop.removeAttribute('src');
 syncTitleBookmark();
 got('titleEdition').textContent=manifest.mode==='fixture'?L('demoEdition'):L('digitalEdition');
 got('aboutAvailable').textContent=got('titleFacts').textContent;
 const covers=got('titleCovers');covers.replaceChildren();
 for(const v of ordered){const c=v.pages.find(x=>x.kind==='cover');if(!c)continue;const item=el('figure'),im=el('img');im.loading='lazy';item.append(im,el('figcaption',L('volume',{n:N(v.ordinal)})));covers.append(item);renderCover(im,v,c);}
 titleChapterList();
}
function titleChapterList(){
 const wrap=got('volumes'),state=progress();
 const filter=fold(got('chapterQuery').value.trim());
 wrap.replaceChildren();let count=0;
 const result=paginateTitleVolumes(manifest.volumes,titlePage,titleAscending,(v,c,n)=>!filter||fold(chapterLabel(v,c)).includes(filter)||fold(c.title).includes(filter)||String(n)===filter);
 titlePage=result.page;const total=result.total;
 got('titlePagination').hidden=!result.matchedVolumes;
 got('titlePageReport').textContent=L('pageNumber',{n:N(titlePage)})+' / '+N(total);
 const numbers=got('titlePageNumbers');numbers.replaceChildren();
 const shown=total<=5?Array.from({length:total},(_,i)=>i+1):[...new Set([1,titlePage-1,titlePage,titlePage+1,total].filter(n=>n>=1&&n<=total))].sort((a,b)=>a-b);
 for(const [i,n]of shown.entries()){
  if(i&&n-shown[i-1]>1){const dots=el('span','…','title-page-gap');dots.setAttribute('aria-hidden','true');numbers.append(dots);}
  const item=action('title-page-number',String(n));item.dataset.pageNumber=n;item.setAttribute('aria-label',L('pageNumber',{n:N(n)})+' / '+N(total));
  if(n===titlePage)item.setAttribute('aria-current','page');numbers.append(item);
 }
 got('titlePagePrev').disabled=titlePage===1;got('titlePageNext').disabled=titlePage===total;
 for(const {volume:v,entries:selection}of result.groups){
  const first=Math.min(...selection.map(x=>x.n)),last=Math.max(...selection.map(x=>x.n));
  const cover=el('details',null,'title-volume'),heading=el('summary');cover.open=true;
  const countEl=el('span',String(selection.length),'volume-count');countEl.append(uiIcon('down'));heading.append(el('strong',L('volume',{n:N(v.ordinal)})+( /parcial/i.test(v.title)?' ('+L('partial')+')':'')),el('span',first!==last?L('chapterRange',{start:N(first),end:N(last)}):L('chapterShort',{n:N(first)})),countEl);cover.append(heading);
  const current=resolveBookmark(v,state[v.id]), sorted=sortPages(v.pages);
  for(const {c,n}of selection){
   const ch=el('article',null,'chapter-card'),firstIndex=sorted.findIndex(x=>x.id===c.firstPageId),lastIndex=sorted.findIndex(x=>x.id===c.lastPageId),readIndex=current?sorted.findIndex(x=>x.id===current.id):-1;
   const chapterPages=chapterScope(v,c.firstPageId).pages,started=!!current&&chapterScope(v,current.id).chapter?.id===c.id, button=action('open','');button.dataset.volume=v.id;button.dataset.chapter=c.id;button.dataset.page=chapterEntry(v,c.id).id;
   const badge=el('span',null,'chapter-language flag-'+flags[locale]);badge.setAttribute('aria-label',LANGUAGE_NAMES[locale]);badge.setAttribute('role','img');badge.title=LANGUAGE_NAMES[locale];
   button.append(badge,el('strong',chapterLabel(v,c)),uiIcon('right'));
   ch.append(button);const meta=el('div',null,'chapter-meta');meta.append(el('span',chapterPages.length===lastIndex-firstIndex+1?quantity(locale,'page',chapterPages.length):L('pagesLeafSummary',{leaves:quantity(locale,'leaf',chapterPages.length),pages:quantity(locale,'page',lastIndex-firstIndex+1)})),el('span',started?L('reading'):readIndex>lastIndex?L('beforeBookmark'):L('available')));ch.append(meta);cover.append(ch);count++;
  }
  wrap.append(cover);
 }
 if(!count)wrap.append(el('p',filter?L('noSearch'):L('noChapters'),'chapter-empty'));
}
got('chapterQuery').addEventListener('input',()=>{titlePage=1;if(manifest)titleChapterList();});
function changeTitlePage(step){
 titlePage+=step;titleChapterList();
 const wrap=got('volumes');wrap.focus({preventScroll:true});
 wrap.scrollIntoView({block:'start',behavior:pref.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'auto'});
}
// Other tabs may move the bookmark while this tab is already on the shelf.
function refreshShelfProgress(){
 if(!manifest||!R.hidden)return;refreshResume();
 const state=progress();
 for(const b of got('volumes').querySelectorAll('button[data-chapter]')){
  const v=manifest.volumes.find(v=>v.id===b.dataset.volume),c=v?.chapters.find(c=>c.id===b.dataset.chapter);
  if(!c)continue;
  const current=resolveBookmark(v,state[v.id]),sorted=sortPages(v.pages),readIndex=current?sorted.findIndex(p=>p.id===current.id):-1,lastIndex=sorted.findIndex(p=>p.id===c.lastPageId);
  const started=!!current&&chapterScope(v,current.id).chapter?.id===c.id;b.dataset.page=chapterEntry(v,c.id).id;
  const status=b.closest('.chapter-card')?.querySelector('.chapter-meta span:last-child');
  if(status)status.textContent=started?L('reading'):readIndex>lastIndex?L('beforeBookmark'):L('available');
 }
}
addEventListener('storage',e=>{
 if(!manifest)return;
 if(e.key===key()||e.key===key()+'.last-volume'||e.key==='apex-reader.progress.'+manifest.editionId)refreshShelfProgress();
 if(e.key==='apex-reader.preferences'&&R.hidden){const fresh=migrateReaderPreferences(readLocal('apex-reader.preferences',{})||{});for(const k of Object.keys(defaults)){const v=fresh[k];if(choices[k]?.includes(v)||typeof defaults[k]==='boolean'&&typeof v==='boolean')pref[k]=v;}document.body.dataset.theme=pref.theme;document.body.classList.toggle('ui-motion',pref.motion);syncDrawerTheme();}
 if(e.key==='apex-reader.title-favorite'&&R.hidden)got('titleBookmark').setAttribute('aria-pressed',String(!!titleSelection()));
});
addEventListener('focus',refreshShelfProgress);
function open(v,id,mode='push',recovered=false){
 routeRecovery=recovered;const warning=got('recovery');
 warning.hidden=!recovered;warning.textContent=recovered?L('recoverPage'):'';
 vol=v;scope=chapterScope(v,id);pages=scope.pages;active=pages.find(x=>x.id===id)??pages[0];got('library').hidden=true;R.hidden=false;R.classList.remove('minimal');panel.hidden=mobile.matches;if(!recovered)setURL(mode);draw(true);S.focus();
}
function route(){
 const ids=location.hash.slice(1).split('/');let v,id,hint;try{v=manifest.volumes.find(x=>x.id===decodeURIComponent(ids[0]));id=decodeURIComponent(ids[1]??'');hint=decodeURIComponent(ids[2]??'');}catch{}
 if(v){const target=resolveDeepLink(v,id,hint,progress()[v.id]);open(v,target.page.id,'replace',target.invalid);}else{library();if(location.hash){got('notice').textContent=L('recoverVolume');history.replaceState(null,'',location.pathname+location.search);}}
}
function controls(){
 document.body.classList.toggle('ui-motion',pref.motion);
 R.classList.toggle('no-header',!pref.header);R.classList.toggle('motion',pref.motion&&!['long','wide'].includes(readingMode()));R.classList.toggle('zoomed',Number(pref.zoom)>1);
 R.classList.toggle('pinned',!panel.hidden&&pref.pin&&!mobile.matches);R.dataset.bar=pref.bar;R.dataset.barStyle=pref.barStyle;
 R.classList.toggle('no-hints',!pref.hints);
 const modal=!panel.hidden&&mobile.matches;
 got('scrim').hidden=!modal;
 for(const id of ['surface','top','nav','progressWrap','restore'])got(id).inert=modal;
 if(modal){panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','settingsTitle');}
 else{panel.removeAttribute('role');panel.removeAttribute('aria-modal');panel.removeAttribute('aria-labelledby');}
 got('restore').ariaExpanded=String(!panel.hidden);$('#top [data-action=menu]').ariaExpanded=String(!panel.hidden);
 document.body.dataset.theme=pref.theme;P.dataset.fit=pref.fit;P.style.setProperty('--z',pref.zoom);
 iconLabel(got('quickLayout'),pref.mode,{single:L('single'),double:L('double'),long:L('long'),wide:L('wide')}[pref.mode]);
 for(const k of Object.keys(pref)){const input=opts.elements[k];if(input.type==='checkbox')input.checked=pref[k];else input.value=pref[k];}
}
function menu(mode=!panel.hidden,source){
 const was=panel.hidden;if(was&&!mode)menuSource=source||document.activeElement;panel.hidden=mode;controls();
 if(was&&!panel.hidden)panel.querySelector('button')?.focus();else if(!was&&panel.hidden)(menuSource?.getClientRects().length?menuSource:S)?.focus();
}
const localizedObservers=new Set();
function stopLocalizedObservers(){for(const o of localizedObservers)o.disconnect();localizedObservers.clear();}
function localizedFigure(page,lazy){
 const f=el('figure');f.dataset.page=page.id;const v=variant(page),record=locale===DEFAULT_LOCALE?{status:'approved',disposition:'unchanged'}:pageRecord(vol,page);
 f.style.setProperty('--ratio',v.width/v.height);f.style.setProperty('--native',v.width+'px');
 const im=el('img');im.width=v.width;im.height=v.height;im.alt=pageAlt(vol,page);im.draggable=false;im.style.visibility='hidden';
 const overlay=record?.disposition==='overlay'?el('img',null,'locale-overlay'):null;
 if(overlay){overlay.alt='';overlay.setAttribute('aria-hidden','true');overlay.draggable=false;overlay.style.visibility='hidden';}
 const footer=page.footer?el('img',null,'locale-overlay editorial-footer'):null;
 if(footer){footer.alt='';footer.setAttribute('aria-hidden','true');footer.draggable=false;footer.style.visibility='hidden';}
 const alert=el('div');alert.hidden=true;alert.setAttribute('role','alert');const retry=action('retry',L('retry'));alert.append(el('p',L('imageError')),retry);
 f.append(im);if(overlay)f.append(overlay);if(footer)f.append(footer);f.append(alert);let loading=false;
 const load=async()=>{if(loading)return;loading=true;retry.disabled=true;retry.textContent=L('retrying');
  try{await renderPair(im,overlay,v,record,footer,page.footer,manifest.mediaOrigins);if(f.isConnected){pageReady(f);const refocus=document.activeElement===retry;alert.hidden=true;if(refocus)S.focus({preventScroll:true});}}
  catch{if(f.isConnected)alert.hidden=false;}
  finally{loading=false;retry.disabled=false;retry.textContent=L('retry');}
 };
 retry.addEventListener('click',load);
 if(lazy&&'IntersectionObserver'in window){const o=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){o.disconnect();localizedObservers.delete(o);void load();}},{root:S,rootMargin:prefetchAllowed(navigator.connection,true)?'800px':'0px'});localizedObservers.add(o);o.observe(f);}else queueMicrotask(load);
 return f;
}
function renderCover(old,v,p){
 const img=old.cloneNode(false);img.removeAttribute('src');img.style.visibility='';img.alt=pageAlt(v,p);
 const oldStack=old.closest('.localized-cover');if(oldStack)oldStack.replaceWith(img);else old.replaceWith(img);
 const asset=variant(p);
 if(locale===DEFAULT_LOCALE&&!mediaShardForPath(asset.path,manifest.mediaOrigins)){img.src=asset.path;return;}
 const stack=el('div',null,'localized-cover'),record=locale===DEFAULT_LOCALE?{status:'approved',disposition:'unchanged'}:pageRecord(v,p);stack.dataset.disposition=record?.disposition??'unknown';const fixedCard=record?.disposition==='unchanged'&&!!img.closest('#titleCovers');stack.style.aspectRatio=fixedCard?'1054/1492':asset.width+'/'+asset.height;img.replaceWith(stack);stack.append(img);img.width=asset.width;img.height=asset.height;img.style.visibility='hidden';
 const layer=record?.disposition==='overlay'?el('img',null,'locale-overlay'):null;
 if(layer){layer.alt='';layer.setAttribute('aria-hidden','true');layer.style.visibility='hidden';stack.append(layer);}
 void renderPair(img,layer,asset,record,null,null,manifest.mediaOrigins).catch(()=>{if(stack.isConnected){const e=el('p',L('imageError'),'locale-cover-error');e.setAttribute('role','status');stack.append(e);}});
}
function figure(page,lazy=false){
 if(locale!==DEFAULT_LOCALE||page.footer||mediaShardForPath(variant(page).path,manifest.mediaOrigins))return localizedFigure(page,lazy);
 const f=el('figure');f.dataset.page=page.id;const v=variant(page);f.style.setProperty('--ratio',v.width/v.height);f.style.setProperty('--native',v.width+'px');
 const im=el('img');im.width=v.width;im.height=v.height;im.alt=page.alt;im.decoding='async';im.loading=lazy?'lazy':'eager';im.draggable=false;
 const error=el('div');error.hidden=true;error.setAttribute('role','alert');const retry=action('retry',L('retry'));error.append(el('p',L('imageError')),retry);f.append(im,error);
 let retrying=false;
 const resetRetry=()=>{retrying=false;retry.removeAttribute('aria-disabled');error.removeAttribute('aria-busy');retry.textContent=L('retry');};
 im.onload=()=>{pageReady(f);const refocus=document.activeElement===retry;resetRetry();error.hidden=true;im.hidden=false;if(refocus)S.focus({preventScroll:true});};
 im.onerror=()=>{resetRetry();im.hidden=true;error.hidden=false;};
 retry.addEventListener('click',()=>{
  if(retrying)return;
  retrying=true;retry.setAttribute('aria-disabled','true');error.setAttribute('aria-busy','true');retry.textContent=L('retrying');
  im.removeAttribute('src');requestAnimationFrame(()=>{if(retry.isConnected)im.src=v.path;});
 });
 im.src=v.path;return f;
}
const labels={cover:'cover',backcover:'backcover',frontmatter:'frontmatter',spread:'spread'};
const label=p=>p.displayNumber!==null?L('pageNumber',{n:N(p.displayNumber)}):labels[p.kind]?L(labels[p.kind]):L('leafNumber',{n:N(p.ordinal)});
function jumpMenus(){
 const ch=got('chapter'), jp=got('jump');ch.replaceChildren();for(const c of vol.chapters)ch.add(new Option(chapterLabel(vol,c),c.id));
 const earlier=manifest.volumes.filter(v=>v.ordinal<vol.ordinal).reduce((n,v)=>n+v.chapters.length,0);
 const numbers=new Map(vol.chapters.map((c,i)=>[c.id,earlier+i+1]));
 jp.replaceChildren();for(const p of pages){const n=numbers.get(p.chapterId);jp.add(new Option(n&&p.displayNumber!==null?L('chapterShort',{n:N(n)})+' · '+label(p):label(p),p.id));}}
function position(save=true){
 const c=scope.chapter;
 const id=pages.indexOf(active), group=g[gid]??[active];
 got('title').textContent=c?chapterLabel(vol,c)+( /parcial/i.test(vol.title)?' · '+L('partial'):''):label(active);
 got('context').textContent=volumeLabel(vol);
 got('counter').title=c?L('chapterLeaves',{n:N(id+1),total:N(pages.length)}):L('editionProgress');
 got('counter').textContent=(group.length===2?N(pages.indexOf(group[0])+1)+'–'+N(pages.indexOf(group[1])+1):N(id+1))+' / '+N(pages.length);
 got('panelCounter').textContent=got('counter').textContent;
 const pr=got('progress');pr.max=pages.length;pr.value=id+1;pr.dir=pref.dir;R.style.setProperty('--segment',100/pages.length+'%');R.style.setProperty('--bar-fill',pages.length>1?(id/(pages.length-1)*100)+'%':'100%');R.dataset.direction=pref.dir;pr.setAttribute('aria-valuetext',L('progressAria',{page:label(active),n:N(id+1),total:N(pages.length)}));
 if(got('jump').options.length){got('jump').value=active.id;got('chapter').value=c?.id??'';}
 for(const [id,step]of [['left',stepForSide(pref.dir,'left')],['right',stepForSide(pref.dir,'right')]]){
  const b=got(id),atBoundary=step===1?gid>=g.length-1:gid===0;
  const continuation=atBoundary?scopedChapterTarget(manifest.volumes,vol.id,active.id,step):null;
  const otherVolume=continuation&&continuation.volume.id!==vol.id;
  b.dataset.action=continuation?'chapter-'+(step===1?'next':'prev'):step===1?'next':'prev';
  iconLabel(b,id,continuation?(otherVolume?'Vol. '+continuation.volume.ordinal:step===1?L('nextChapterShort'):L('prevChapterShort')):step===1?L('next'):L('previous'),id==='right');
  if(continuation)b.setAttribute('aria-label',L('goChapter',{title:chapterLabel(continuation.volume,continuation.chapter),volume:L('volume',{n:N(continuation.volume.ordinal)})}));else b.removeAttribute('aria-label');
  b.disabled=atBoundary&&!continuation;
 }
 for(const [name,delta] of [['prev',-1],['next',1]]){
  const ch=scopedChapterTarget(manifest.volumes,vol.id,active.id,delta);
  const v=volumeTarget(manifest.volumes,vol.id,delta);
  const cbutton=panel.querySelector('[data-action=chapter-'+name+']'), vbutton=panel.querySelector('[data-action=volume-'+name+']');
  cbutton.disabled=!ch;vbutton.disabled=!v;
  cbutton.title=ch?chapterLabel(ch.volume,ch.chapter):L('noChapterDirection');vbutton.title=v?volumeLabel(v):L('noVolumeDirection');
 }
 got('copyFallback').hidden=true;got('copyStatus').textContent='';
 if(save&&!routeRecovery){writeLocal(key(),{...progress(),[vol.id]:bookmarkFor(active)});writeLocal(key()+'.last-volume',vol.id);setURL();}
}
function pageReady(f){f.dataset.loaded='true';f.dispatchEvent(new Event('apex-page-ready',{bubbles:true}));}
function stopPrefetch(){
 prefetchWait?.abort();prefetchWait=null;
 for(const im of preloads)im.removeAttribute('src');
 preloads=[];
}
function scheduleAdjacentPrefetch(version){
 if(!prefetchAllowed(navigator.connection,true))return;
 const controller=new AbortController();prefetchWait=controller;
 const attempt=()=>{
  if(version!==drawVersion||R.hidden){controller.abort();return;}
  const figures=[...P.querySelectorAll('figure')];
  if(!prefetchAllowed(navigator.connection,figures.length>0&&figures.every(f=>f.dataset.loaded==='true')))return;
  controller.abort();prefetchWait=null;
  // At most one next group; previous pages have already been viewed.
  preloads=(g[gid+1]??[]).filter(p=>!mediaShardForPath(variant(p).path,manifest.mediaOrigins)).map(p=>{const im=new Image();im.fetchPriority='low';im.src=variant(p).path;return im;});
 };
 P.addEventListener('apex-page-ready',attempt,{signal:controller.signal});attempt();
}
navigator.connection?.addEventListener?.('change',()=>{if(!prefetchAllowed(navigator.connection,true))stopPrefetch();});
function draw(rebuildMenus=false,save=true){
 stopPrefetch();observer?.disconnect();stopLocalizedObservers();clearTimeout(scrollSyncTimer);const version=++drawVersion;controls();const mode=readingMode(),long=mode==='long'||mode==='wide';g=groupsFor(pages,mode,pref.offset);gid=groupAt(g,active.id);
 const current=g[gid];P.classList.toggle('rtl',pref.dir==='rtl');P.classList.toggle('long',mode==='long');P.classList.toggle('wide',mode==='wide');P.style.setProperty('--count',current.length);
 let wanted=long?pages:current;P.replaceChildren(...wanted.map((x,i)=>figure(x,long&&Math.abs(i-pages.indexOf(active))>(prefetchAllowed(navigator.connection,true)?1:0))));
 if(R.classList.contains('mobile-immersive')){
  const next=scopedChapterTarget(manifest.volumes,vol.id,active.id,1),end=el('div',null,'immersive-end');
  end.append(next?action('chapter-next',L('continueChapter',{title:chapterLabel(next.volume,next.chapter)})):el('p',L('endAvailable')));P.append(end);
 }
 if(rebuildMenus)jumpMenus();position(save);
 if(long){scrollGuard=performance.now()+250;requestAnimationFrame(()=>{if(version!==drawVersion||R.hidden)return;scrollToPage(active.id,'auto');if(!('IntersectionObserver'in window))return;
 observer=new IntersectionObserver(entries=>{if(version!==drawVersion||R.hidden||!(P.classList.contains('long')||P.classList.contains('wide')))return;if(performance.now()<scrollGuard){scheduleScrollSync();return;}const hit=entries.filter(x=>x.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(hit){active=pages.find(p=>p.id===hit.target.dataset.page)||active;gid=groupAt(g,active.id);position();}}, {root:S,rootMargin:mode==='wide'?'0px -34% 0px -34%':'-25% 0px -45% 0px'});P.querySelectorAll('figure').forEach(e=>observer.observe(e));});}
 else {S.scrollTop=0; S.scrollLeft=0;scheduleAdjacentPrefetch(version);}
}
// Reconcile scrolls that occur during a programmatic jump; IntersectionObserver
// need not emit another event once the user stops moving.
function scheduleScrollSync(){
 const version=drawVersion;clearTimeout(scrollSyncTimer);
 scrollSyncTimer=setTimeout(()=>{
  if(version!==drawVersion||R.hidden||!(P.classList.contains('long')||P.classList.contains('wide')))return;
  if(performance.now()<scrollGuard){scheduleScrollSync();return;}
  const wide=P.classList.contains('wide'),r=S.getBoundingClientRect();
  const start=wide?r.left+r.width*.34:r.top+r.height*.25;
  const end=wide?r.right-r.width*.34:r.bottom-r.height*.45;
  const center=(start+end)/2;
  let best=null,score=Infinity;
  for(const f of P.querySelectorAll('figure')){
   const x=f.getBoundingClientRect(),a=wide?x.left:x.top,b=wide?x.right:x.bottom;
   if(a>=end||b<=start)continue;
   // Keep an explicitly selected page while it remains in the reading band.
   if(f.dataset.page===active.id)return;
   const distance=Math.abs((a+b)/2-center);
   if(distance<score){best=f;score=distance;}
  }
  if(best){active=pages.find(p=>p.id===best.dataset.page)||active;gid=groupAt(g,active.id);position();}
 },Math.max(16,scrollGuard-performance.now()+16));
}
S.addEventListener('scroll',()=>{if(performance.now()<scrollGuard)scheduleScrollSync();else if(R.classList.contains('mobile-immersive'))R.classList.add('restore-dimmed');},{passive:true});
function scrollToPage(id,behavior='auto'){const t=[...P.children].find(x=>x.dataset.page===id);if(t){if(readingMode()==='wide')t.scrollIntoView({block:'nearest',inline:'center',behavior});else S.scrollTo({top:t.getBoundingClientRect().top-S.getBoundingClientRect().top+S.scrollTop-(R.classList.contains('mobile-immersive')?4:52),behavior});}}
function jump(id){const p=pages.find(x=>x.id===id);if(!p)return;routeRecovery=false;got('recovery').hidden=true;active=p;if(['long','wide'].includes(readingMode())){gid=groupAt(g,active.id);scrollGuard=performance.now()+300;scrollToPage(id);position();}else draw();}
function move(step){const n=g[gid+step];if(n)jump(n[0].id);}
function stepChapter(delta){const x=scopedChapterTarget(manifest.volumes,vol.id,active.id,delta);if(x)open(x.volume,x.pageId);}
function stepVolume(delta){const v=volumeTarget(manifest.volumes,vol.id,delta);if(v)open(v,resolveBookmark(v,progress()[v.id])?.id??sortPages(v.pages)[0].id);}
async function copyPage(){
 const fragment=pageFragment(vol.id,active.id,active.chapterId);
 const portable=location.protocol==='file:';
 const link=portable?fragment:location.href.split('#')[0]+fragment;
 try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(link);got('copyStatus').textContent=portable?L('offlineBookmarkCopied'):L('linkCopied');}
 catch{const input=got('copyFallback');input.hidden=false;input.value=link;input.focus();input.select();got('copyStatus').textContent=L('selectCopy');}
}
const dialog=got('settings');
function chooseTab(tab,focus=false){
 dialog.querySelectorAll('[role=tab]').forEach(b=>{const selected=b===tab;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;got(b.getAttribute('aria-controls')).hidden=!selected;});
 if(focus)tab.focus();
}
dialog.querySelector('[role=tablist]').addEventListener('keydown',e=>{
 const labels=[...dialog.querySelectorAll('[role=tab]')];const i=labels.indexOf(document.activeElement);
 const next=e.key==='Home'?0:e.key==='End'?labels.length-1:['ArrowDown','ArrowRight'].includes(e.key)?i+1:['ArrowUp','ArrowLeft'].includes(e.key)?i-1:null;
 if(i<0||next===null)return;
 e.preventDefault();e.stopPropagation();chooseTab(labels[(next+labels.length)%labels.length],true);
});
dialog.addEventListener('click',e=>{const t=e.target.closest('[role=tab]');if(t)chooseTab(t);});
let fullscreenFallback=false;
function syncFullscreen(){
 const immersive=document.fullscreenElement===R||fullscreenFallback,continuous=immersive&&mobile.matches;
 const changed=R.classList.contains('mobile-immersive')!==continuous;
 R.classList.toggle('immersive',immersive);R.classList.toggle('mobile-immersive',continuous);
 if(changed){R.classList.remove('restore-dimmed');if(active&&!R.hidden)draw(false,false);}
 $('[data-action=fullscreen]').textContent=immersive?L('exitFullscreen'):L('fullscreen');
 $('[data-action=fullscreen]').setAttribute('aria-pressed',String(immersive));
}
document.addEventListener('fullscreenchange',syncFullscreen);
async function toggleFullscreen(){
 if(document.fullscreenElement===R){
  try{await document.exitFullscreen();}catch{/* Browser may already be exiting. */}
 }else if(fullscreenFallback){
  fullscreenFallback=false;
 }else{
  try{
   if(!R.requestFullscreen)throw Error('Fullscreen unavailable');
   await R.requestFullscreen();
  }catch{fullscreenFallback=true;}
 }
 syncFullscreen();
 menu(true);S.focus({preventScroll:true});
}
function goLibrary(){
 fullscreenFallback=false;syncFullscreen();
 if(document.fullscreenElement===R)document.exitFullscreen?.().catch(()=>{});
 vol=null;active=null;setURL('push');library();got('main').focus();}
document.addEventListener('click',e=>{if(!got('titleLanguagePanel').hidden&&!e.target.closest('#titleLanguagePanel,#titleLanguage'))titleLanguage(false);const b=e.target.closest('button[data-action]');if(!b||b.disabled||(!manifest&&(b.hasAttribute('data-needs-manifest')||b.dataset.action==='open')))return;switch(b.dataset.action){
case 'title-menu':titleMenu(!titleDrawer.open,true);break;
case 'title-menu-close':titleMenu(false,true);break;
case 'open-privacy':if(!got('titlePrivacy').open)got('titlePrivacy').showModal();break;
case 'close-privacy':got('titlePrivacy').close();break;
case 'title-theme':titleDrawerView(true);break;
case 'title-theme-back':titleDrawerView(false);break;
case 'title-theme-select':{const theme=b.dataset.themeChoice;if(choices.theme.includes(theme)){pref.theme=theme;persistPreference('theme');document.body.dataset.theme=theme;syncDrawerTheme();}break;}
case 'title-read':titleMenu(false);got('titleRead').click();break;
case 'title-search':{const n=got('titleSearch');n.hidden=!n.hidden;b.setAttribute('aria-expanded',String(!n.hidden));if(!n.hidden){titleTab('chapters');got('chapterQuery').focus();}else{got('chapterQuery').value='';titlePage=1;titleChapterList();}break;}
case 'title-tab':titleTab(b.dataset.tabTarget,b.hasAttribute('role')||titleDrawer.contains(b));break;
case 'title-sort':titleAscending=!titleAscending;titlePage=1;titleChapterList();break;
case 'title-page-prev':changeTitlePage(-1);break;
case 'title-page-next':changeTitlePage(1);break;
case 'title-page-number':{const page=Number(b.dataset.pageNumber);if(page!==titlePage)changeTitlePage(page-titlePage);break;}
case 'title-language':titleLanguage(got('titleLanguagePanel').hidden,true);break;
case 'title-language-current':titleLanguage(false,true);break;
case 'title-language-select':{if(!selectLocale(b.dataset.locale)){titleFeedback(L('releasePending'));break;}titleLanguage(false,true);break;}
case 'copy-title':void copyTitle();break;
case 'bookmark-title':{const active=!titleSelection();writeLocal('apex-reader.title-favorite',active);syncTitleBookmark();
 titleFeedback(!!titleSelection()===active?(active?L('saved'):L('removed')):L('saveFailed'));break;}
case 'synopsis':{const section=b.closest('.title-summary');const expanded=section.classList.toggle('is-expanded');b.setAttribute('aria-expanded',String(expanded));iconLabel(b,expanded?'up':'down',expanded?L('less'):L('more'));break;}
case 'open':{refreshShelfProgress();const v=manifest.volumes.find(x=>x.id===b.dataset.volume);if(v)open(v,b.dataset.page);break;}
case 'menu':R.classList.remove('minimal');menu(!panel.hidden,b);break;
case 'settings':if(!dialog.open)dialog.showModal();break;
case 'close-settings':dialog.close();break;
case 'quick-layout':{const choices=['single','double','long','wide'];pref.mode=choices[(choices.indexOf(pref.mode)+1)%choices.length];persistPreference('mode');draw(false,false);break;}
case 'prev':move(-1);break;case 'next':move(1);break;
case 'library':goLibrary();break;
case 'chapter-prev':stepChapter(-1);break;case 'chapter-next':stepChapter(1);break;
case 'volume-prev':stepVolume(-1);break;case 'volume-next':stepVolume(1);break;
case 'copy-page':copyPage();break;
case 'fullscreen':void toggleFullscreen();break;
}});
opts.addEventListener('change',e=>{const x=e.target;if(!Object.hasOwn(pref,x.name))return;pref[x.name]=x.type==='checkbox'?x.checked:x.value;persistPreference(x.name);draw(false,false);});
got('jump').addEventListener('change',e=>jump(e.target.value));
got('chapter').addEventListener('change',e=>open(vol,chapterEntry(vol,e.target.value).id));
got('progress').addEventListener('input',e=>jump(pages[Number(e.target.value)-1]?.id));
document.addEventListener('keydown',e=>{if(R.hidden||dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Tab'&&panel.getAttribute('aria-modal')==='true'){
  const nodes=[...panel.querySelectorAll('button,select,input')].filter(n=>!n.disabled&&n.getClientRects().length);
  if(nodes.length){const first=nodes[0],last=nodes.at(-1);if((e.shiftKey&&document.activeElement===first)||(!e.shiftKey&&document.activeElement===last)){e.preventDefault();(e.shiftKey?last:first).focus();}}
  return;
 }
 if(e.key==='Escape'){if(!panel.hidden){menu(true);e.preventDefault();}else if(fullscreenFallback){fullscreenFallback=false;syncFullscreen();e.preventDefault();}else if(document.fullscreenElement===R){void document.exitFullscreen?.();e.preventDefault();}else if(Number(pref.zoom)>1){pref.zoom='1';persistPreference('zoom');draw(false,false);}else R.classList.remove('minimal');return;}
 if(e.target.matches('input,textarea,select,[contenteditable]'))return;
 if(e.key.toLowerCase()==='m'){R.classList.remove('minimal');menu();return;}
 if(e.target.matches('button'))return;
 let k=0;if(e.key==='PageDown')k=1;if(e.key==='PageUp')k=-1;if(e.key==='ArrowLeft')k=stepForSide(pref.dir,'left');if(e.key==='ArrowRight')k=stepForSide(pref.dir,'right');
 if(k){e.preventDefault();move(k);}else if(e.key==='Home'||e.key==='End'){e.preventDefault();jump(e.key==='Home'?pages[0].id:pages.at(-1).id);}
});
let pointer=null;
S.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'&&e.isPrimary)pointer={x:e.clientX,y:e.clientY,id:e.pointerId};});
S.addEventListener('pointercancel',()=>pointer=null);
S.addEventListener('pointerup',e=>{if(pointer?.id!==e.pointerId)return;if(!['long','wide'].includes(readingMode())&&Number(pref.zoom)<=1&&(visualViewport?.scale??1)<=1){const k=pageForGesture(pref.dir,e.clientX-pointer.x,e.clientY-pointer.y);if(k){lastGesture=performance.now();move(k);}}pointer=null;});
S.addEventListener('click',e=>{if(e.target.closest('button')||performance.now()-lastGesture<280||(visualViewport?.scale??1)>1)return;
 if(R.classList.contains('mobile-immersive')){R.classList.remove('restore-dimmed');return;}
 if(Number(pref.zoom)>1)return;
 const x=(e.clientX-S.getBoundingClientRect().left)/S.clientWidth;
 if(!['long','wide'].includes(readingMode())&&(x<.24||x>.76)){move(stepForSide(pref.dir,x<.24?'left':'right'));}
 else {R.classList.remove('minimal');menu(!panel.hidden,S);}
});
mobile.addEventListener('change',()=>{
 const prior=document.activeElement;
 syncFullscreen();controls();
 if(mobile.matches&&!R.hidden&&!panel.hidden&&!dialog.open&&!panel.contains(prior)
    &&(prior===document.body||prior?.closest('[inert]')||document.activeElement===document.body)){
  if(prior!==document.body)menuSource=prior;
  panel.querySelector('button:not(:disabled)')?.focus();
 }
});
addEventListener('hashchange',()=>manifest&&route());
(async()=>{try{const source=manifestRequest(location.search);const res=await fetch(source.path,{cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);const raw=await res.arrayBuffer(),data=JSON.parse(new TextDecoder().decode(raw));if(!validManifest(data)||data.mode!==source.mode)throw Error(L('manifestInvalid'));manifest=data;try{localeRelease=new LocaleRelease(data,await sha256(raw));await localeRelease.load();}catch{localeRelease=null;}const requested=new URL(location.href).searchParams.get('lang')??readLocal('apex-reader.locale',DEFAULT_LOCALE);const unavailable=!selectLocale(requested,{persist:false,refresh:false});if(unavailable)selectLocale(DEFAULT_LOCALE,{persist:false,refresh:false});for(const button of document.querySelectorAll('[data-needs-manifest]'))button.disabled=false;route();if(unavailable&&requested!==DEFAULT_LOCALE){const n=R.hidden?got('notice'):got('recovery');n.hidden=false;n.textContent=L('releasePending');}}catch(e){const n=got('notice');n.textContent=L('libraryError',{detail:e.message})+' ';const b=el('button',L('retry'));b.onclick=()=>location.reload();n.append(b);}})();



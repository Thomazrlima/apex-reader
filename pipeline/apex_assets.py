#!/usr/bin/env python3
"""Offline, deterministic preparation of approved APEX Reader release assets."""
from __future__ import annotations
import argparse, collections, hashlib, io, json, os, re, shutil, tempfile
from pathlib import Path, PurePosixPath
from PIL import Image, ImageChops, ImageStat, ImageCms, features, __version__ as PIL_VERSION
from math import log10
MAX=50_000_000
MAX_EXTENDED=60_000_000
ID=re.compile(r'^[a-z0-9][a-z0-9-]{0,79}$')
HASH=re.compile(r'^[a-f0-9]{64}$')
KINDS={'cover','frontmatter','story','spread','backcover'}
VERSION='2'
class BuildError(ValueError):pass
def require(ok,msg):
 if not ok:raise BuildError(msg)
def sha(b):return hashlib.sha256(b).hexdigest()
def dump(x):return (json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'))+'\n').encode('utf-8')
def identifier(x):return isinstance(x,str) and ID.fullmatch(x)
def valid_text(x,n):return isinstance(x,str) and 1<=len(x)<=n
def exact_keys(d,required,optional=()):
 require(isinstance(d,dict),'expected object');require(set(required)<=d.keys()<=set(required)|set(optional),'unknown or missing fields')
def safe_source(root,rel):
 require(isinstance(rel,str) and rel and '\\' not in rel and not rel.startswith('/') and not any(x in ('','..','.') for x in rel.split('/')),'unsafe source path')
 p=root.joinpath(*PurePosixPath(rel).parts)
 require(p.resolve().is_relative_to(root.resolve()),'source escapes root')
 require(not any(q.is_symlink() for q in [p,*p.parents] if q.is_relative_to(root)),'symlink source forbidden')
 require(p.is_file(),'missing source: '+rel)
 return p
def load_source(root,p):
 path=safe_source(root,p['source'])
 b=path.read_bytes(); require(HASH.fullmatch(p['sourceSha256'] or '') is not None and sha(b)==p['sourceSha256'],'source hash mismatch: '+p['id'])
 expected={'.png':'PNG','.webp':'WEBP'}.get(path.suffix.lower())
 require(expected is not None,'master must be WebP or PNG')
 try:
  with Image.open(io.BytesIO(b)) as im:
   require(im.format==expected and getattr(im,'n_frames',1)==1,'wrong MIME or animated master')
   im.verify()
  with Image.open(io.BytesIO(b)) as im:
   require(im.width*im.height<=40_000_000 and min(im.size)>0,'image dimensions invalid')
   require(im.mode in ('RGB','L','RGBA','P'),'unsupported master color mode')
   transparency='transparency' in im.info or im.mode=='RGBA'
   alpha=im.convert('RGBA').getchannel('A') if transparency else None
   profile=im.info.get('icc_profile')
   if profile:
    try:
     src_profile=ImageCms.ImageCmsProfile(io.BytesIO(profile))
     out=ImageCms.profileToProfile(im if im.mode=='L' else im.convert('RGB'),src_profile,ImageCms.createProfile('sRGB'),outputMode='RGB')
    except (ImageCms.PyCMSError,OSError,ValueError) as e:raise BuildError('invalid/incompatible ICC profile: '+p['id']) from e
    color_policy='embedded-icc-converted-to-srgb'
   else:
    require('gamma' not in im.info or 'srgb' in im.info or abs(float(im.info['gamma'])-.45455)<.015,'unsupported unprofiled PNG gamma')
    out=im.convert('RGB');color_policy='srgb-assumed-for-unprofiled-'+expected.lower()
   if transparency:
    white=Image.new('RGB',out.size,'white');white.paste(out,mask=alpha);out=white
 except (OSError,Image.DecompressionBombError) as e:raise BuildError('invalid image: '+p['id']) from e
 return out,sha(out.tobytes()+str(out.size).encode()),{'colorPolicy':color_policy,'transparencyFlattenedOnWhite':transparency}
def validate_config(cfg):
 exact_keys(cfg,('editionId','mode','volume','pages','chapters'))
 require(identifier(cfg['editionId']),'invalid edition id');require(cfg['mode'] in ('fixture','published'),'invalid mode')
 v=cfg['volume'];exact_keys(v,('id','title','ordinal'))
 require(identifier(v['id']) and valid_text(v['title'],120) and type(v['ordinal']) is int and v['ordinal']>=1,'invalid volume')
 chapters=cfg['chapters'];require(isinstance(chapters,list) and chapters,'chapters required')
 ids=[]
 for c in chapters:
  exact_keys(c,('id','title'));require(identifier(c['id']) and valid_text(c['title'],120),'invalid chapter')
  ids.append(c['id'])
 require(len(ids)==len(set(ids)),'duplicate chapters')
 pages=cfg['pages'];require(isinstance(pages,list) and len(pages)>=3,'pages required')
 seen=set();sources=set();hashes=set();nums=collections.defaultdict(list);actual=[];last_chapter=None
 for i,p in enumerate(pages,1):
  exact_keys(p,('id','ordinal','kind','layout','displayNumber','alt','source','sourceSha256','approved'),('chapterId',))
  require(p['approved'] is True,'unapproved source: '+str(p['id']))
  require(identifier(p['id']) and p['id'] not in seen,'duplicate or invalid page id');seen.add(p['id'])
  require(type(p['ordinal']) is int and p['ordinal']==i,'sequence must be contiguous and ordered')
  require(p['source'] not in sources,'duplicate master path');sources.add(p['source'])
  require(isinstance(p['sourceSha256'],str) and HASH.fullmatch(p['sourceSha256']) and p['sourceSha256'] not in hashes,'duplicate/invalid master hash');hashes.add(p['sourceSha256'])
  require(p['kind'] in KINDS and p['layout'] in ('singleton','pairable') and valid_text(p['alt'],300),'invalid kind/layout/alt')
  if p['kind']!='story':require(p['layout']=='singleton','non-story page must be singleton')
  if p['kind'] in ('story','spread'):
   c=p.get('chapterId');require(c in ids,'story requires valid chapter')
   require(type(p['displayNumber']) is int and p['displayNumber']>=1,'story requires positive display number')
   if c!=last_chapter:
    require(c not in actual,'non-contiguous chapter');actual.append(c);last_chapter=c
   nums[c].append(p['displayNumber'])
  else:
   require('chapterId' not in p and p['displayNumber'] is None,'editorial page has story fields')
   if last_chapter and p['kind']=='frontmatter':require(not any(q['kind'] in ('story','spread') for q in pages[i:]),'interrupted chapter with frontmatter')
  require((p['kind']=='cover')==(i==1),'exactly one leading cover')
  require((p['kind']=='backcover')==(i==len(pages)),'exactly one trailing backcover')
 require(actual==ids,'chapter order or membership mismatch')
 for c,ns in nums.items():require(ns==list(range(1,len(ns)+1)),f'chapter {c} display numbers must be contiguous from 1')
def encode(im,width,q,source_hash,cache):
 h=round(im.height*width/im.width)
 key=sha(dump({'source':source_hash,'w':width,'h':h,'q':q,'tool':VERSION,'pillow':PIL_VERSION,'webp':features.version('webp')}))
 cached=cache/(key+'.webp') if cache else None;meta=cache/(key+'.json') if cache else None
 if cached and cached.is_file() and meta.is_file():
  try:
   raw=cached.read_bytes();m=json.loads(meta.read_bytes())
   if m=={'sha256':sha(raw),'bytes':len(raw),'width':width,'height':h}:
    with Image.open(io.BytesIO(raw)) as a:
     if a.format=='WEBP' and a.size==(width,h):a.load();return raw,True
  except (OSError,ValueError):pass
 ref=im if width==im.width else im.resize((width,h),Image.Resampling.LANCZOS)
 buf=io.BytesIO();ref.save(buf,format='WEBP',quality=q,method=4);raw=buf.getvalue()
 if cache:
  for target,data in [(cached,raw),(meta,dump({'sha256':sha(raw),'bytes':len(raw),'width':width,'height':h}))]:
   fd,temp=tempfile.mkstemp(dir=cache)
   try:
    with os.fdopen(fd,'wb') as f:f.write(data)
    os.replace(temp,target)
   finally:
    if os.path.exists(temp):os.unlink(temp)
 return raw,False
def quality_metric(im,raw):
 with Image.open(io.BytesIO(raw)) as x:dec=x.convert('RGB')
 if dec.size!=im.size:dec=dec.resize(im.size,Image.Resampling.LANCZOS)
 d=ImageChops.difference(im,dec);rms=ImageStat.Stat(d).rms;mse=sum(n*n for n in rms)/3
 return mse,99.0 if mse==0 else 10*log10(65025/mse)
def manifest(cfg,choices,budget=MAX):
 pages=[];chapters=[]
 for p,c in zip(cfg['pages'],choices):
  path=f"media/{cfg['volume']['id']}/{p['id']}-{c['hash'][:16]}.webp"
  item={k:p[k] for k in ('id','ordinal','kind','layout','displayNumber','alt')}
  if 'chapterId' in p:item['chapterId']=p['chapterId']
  item['variants']=[{'path':path,'format':'webp','width':c['width'],'height':c['height'],'bytes':len(c['raw']),'sha256':c['hash']}];pages.append(item)
 for ch in cfg['chapters']:
  members=[p['id'] for p in pages if p.get('chapterId')==ch['id']]
  chapters.append({**ch,'firstPageId':members[0],'lastPageId':members[-1]})
 vol={**cfg['volume'],'assetBudgetBytes':budget,'assetBytesTotal':sum(len(c['raw']) for c in choices),'chapters':chapters,'pages':pages}
 return {'schemaVersion':1,'editionId':cfg['editionId'],'mode':cfg['mode'],'readingDirection':'rtl','volumes':[vol]}
def prepare(config,source_root,output_root,*,limit=MAX,allow_resize=False,cache=None):
 require(type(limit) is int and 0<limit<=MAX_EXTENDED,'invalid budget')
 budget=MAX if limit<=MAX else MAX_EXTENDED
 source_root=Path(source_root).resolve();output_root=Path(output_root).resolve()
 require(source_root.is_dir(),'source root missing');require(not output_root.is_relative_to(source_root) and not source_root.is_relative_to(output_root),'output/source must be separate trees')
 if cache:
  cache=Path(cache).resolve();require(not cache.is_relative_to(source_root) and not cache.is_relative_to(output_root) and not output_root.is_relative_to(cache),'cache must be separate');cache.mkdir(parents=True,exist_ok=True)
 cfg=json.loads(Path(config).read_bytes());validate_config(cfg)
 images=[];source_meta=[];pixels=set();cache_hits=0
 # validate all masters first, before generating candidates
 for p in cfg['pages']:
  im,digest,meta=load_source(source_root,p);require(digest not in pixels,'duplicate decoded master');pixels.add(digest);images.append(im);source_meta.append(meta)
 cands=[[] for _ in images]
 def add_stage(stage):
  nonlocal cache_hits
  for i,(p,im) in enumerate(zip(cfg['pages'],images)):
   width,q=stage(im,p)
   if any(x['width']==width and x['q']==q for x in cands[i]):continue
   raw,hit=encode(im,width,q,p['sourceSha256'],cache);cache_hits+=int(hit)
   mse,psnr=quality_metric(im,raw)
   cands[i].append({'width':width,'height':round(im.height*width/im.width),'q':q,'raw':raw,'hash':sha(raw),'mse':mse,'psnr':round(psnr,3)})
 add_stage(lambda im,p:(im.width,93 if p['kind'] in ('cover','frontmatter','backcover') else 90))
 indexes=[0]*len(images)
 def current():return [cs[idx] for cs,idx in zip(cands,indexes)]
 def needed():
  ch=current();return sum(len(c['raw']) for c in ch)+len(dump(manifest(cfg,ch,budget)))
 def optimize():
  while needed()>limit:
   options=[]
   for i,cs in enumerate(cands):
    old=cs[indexes[i]]
    for ni,new in enumerate(cs):
     if ni<=indexes[i]:continue
     saved=len(old['raw'])-len(new['raw'])
     if saved>0:
      weight=2 if cfg['pages'][i]['kind']!='story' else 1
      options.append((max(0,new['mse']-old['mse'])*images[i].width*images[i].height*weight/saved,i,ni))
   if not options:return
   _,i,ni=min(options);indexes[i]=ni
 if needed()>limit:
  add_stage(lambda im,p:(im.width,90 if p['kind']!='story' else 88));optimize()
 if needed()>limit:
  add_stage(lambda im,p:(im.width,88 if p['kind']!='story' else 85));optimize()
 if needed()>limit and allow_resize:
  add_stage(lambda im,p:(min(850,im.width),90 if p['kind']!='story' else 88));optimize()
 if needed()>limit and allow_resize:
  add_stage(lambda im,p:(min(800,im.width),88 if p['kind']!='story' else 85));optimize()
 require(needed()<=limit,'asset+manifest budget exceeded; no release created')
 chosen=current();m=manifest(cfg,chosen,budget);mb=dump(m)
 # Versioned immutable release folder, no absolute paths or master hashes in published manifest.
 release_id=sha(mb)[:20];output_root.mkdir(parents=True,exist_ok=True)
 target=output_root/release_id
 report={'releaseId':release_id,'imagesBytes':m['volumes'][0]['assetBytesTotal'],'manifestBytes':len(mb),'totalBytes':needed(),'limitBytes':limit,'marginBytes':limit-needed(),'visualReviewRequired':True,'cacheHits':cache_hits,'sourceBytesPreserved':True,'qualities':dict(sorted(collections.Counter(c['q'] for c in chosen).items())),'resizedPages':[p['id'] for p,im,c in zip(cfg['pages'],images,chosen) if c['width']!=im.width],'meanPsnrRgbDb':round(sum(c['psnr'] for c in chosen)/len(chosen),3),'minPsnrRgbDb':min(c['psnr'] for c in chosen),'pages':[{'id':p['id'],'sourceWidth':im.width,'sourceHeight':im.height,'quality':c['q'],'psnrRgbDb':c['psnr'],**meta,**item['variants'][0]} for p,im,c,meta,item in zip(cfg['pages'],images,chosen,source_meta,m['volumes'][0]['pages'])]}
 def verify_release(path):
  require((path/'manifest.json').read_bytes()==mb,'release id collision')
  expected={'manifest.json'}
  for item,c in zip(m['volumes'][0]['pages'],chosen):
   v=item['variants'][0];p=path/v['path'];expected.add(v['path']);require(p.is_file() and sha(p.read_bytes())==v['sha256'] and p.stat().st_size==v['bytes'],'release asset mismatch')
  actual={str(p.relative_to(path)) for p in path.rglob('*') if p.is_file()}
  require(actual==expected,'unexpected release files')
  require(sum((path/p).stat().st_size for p in expected)<=limit,'actual bytes exceed budget')
 if target.exists():verify_release(target);return target,report
 stage=Path(tempfile.mkdtemp(prefix='.stage-',dir=output_root))
 try:
  for item,c in zip(m['volumes'][0]['pages'],chosen):
   p=stage/item['variants'][0]['path'];p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(c['raw'])
  (stage/'manifest.json').write_bytes(mb);verify_release(stage)
  try:stage.rename(target)
  except FileExistsError:verify_release(target)
 finally:
  if stage.exists():shutil.rmtree(stage)
 return target,report
def main():
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--config',required=True,type=Path);p.add_argument('--source-root',required=True,type=Path);p.add_argument('--output-root',required=True,type=Path);p.add_argument('--cache',type=Path);p.add_argument('--limit-bytes',type=int,default=MAX);p.add_argument('--allow-resize',action='store_true');p.add_argument('--report',type=Path)
 a=p.parse_args()
 try:
  target,report=prepare(a.config,a.source_root,a.output_root,limit=a.limit_bytes,allow_resize=a.allow_resize,cache=a.cache)
  if a.report:
   require(not a.report.resolve().is_relative_to(a.source_root.resolve()) and not a.report.resolve().is_relative_to(target),'report must be outside source and release')
   a.report.write_bytes(dump(report))
  print(json.dumps({'release':str(target),**report},ensure_ascii=False,indent=2));return 0
 except (BuildError,OSError,ValueError) as e:
  print('ERROR:',e,file=__import__('sys').stderr);return 1
if __name__=='__main__':raise SystemExit(main())

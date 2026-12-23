#!/usr/bin/env python3
"""Replace only an approved cover in a prepared single-volume private Reader ZIP."""
from __future__ import annotations
import argparse,copy,hashlib,io,json,os,re,tempfile,zipfile
from pathlib import Path,PurePosixPath
from PIL import Image,ImageCms
from apex_assets import MAX,BuildError,require,sha,dump,quality_metric,ID,HASH
def gitsha(b):return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def safe_member(n):
 return (isinstance(n,str) and n and not n.startswith('/') and '\\' not in n and not any(p in ('','.','..') for p in n.split('/')))
def archive_read(path):
 require(path.stat().st_size<=MAX,'input archive exceeds budget')
 with zipfile.ZipFile(path) as z:
  infos=z.infolist();names=[i.filename for i in infos]
  require(len(names)==len(set(names)) and all(safe_member(n) for n in names),'unsafe/duplicate ZIP path')
  require(sum(i.file_size for i in infos)<=MAX,'expanded ZIP exceeds budget')
  require(all(not i.is_dir() and (i.external_attr>>16)&0o170000!=0o120000 for i in infos),'directories/symlinks forbidden')
  require(z.testzip() is None,'ZIP CRC mismatch')
  return {n:z.read(n) for n in names}
def validate_assets(files):
 require('manifest.json' in files,'missing manifest')
 m=json.loads(files['manifest.json']);require(m.get('schemaVersion')==1 and m.get('readingDirection')=='rtl' and isinstance(m.get('volumes'),list) and len(m['volumes'])==1,'wrong manifest')
 v=m['volumes'][0];require(v.get('assetBudgetBytes')==MAX,'wrong asset budget')
 pages=v['pages'];require(isinstance(pages,list) and pages and [p['ordinal'] for p in pages]==list(range(1,len(pages)+1)),'bad page order')
 require(len({p['id'] for p in pages})==len(pages),'duplicate page')
 require(pages[0]['kind']=='cover' and pages[-1]['kind']=='backcover' and sum(p['kind']=='cover' for p in pages)==1,'wrong cover order')
 require(pages[0]['layout']=='singleton' and len(pages[0]['variants'])==1,'cover must be singleton with one variant')
 paths=set();total=0
 for p in pages:
  for var in p['variants']:
   path=var['path'];require(safe_member(path) and path.startswith('media/') and path not in paths,'bad/duplicate asset path');paths.add(path)
   require(path in files,'missing asset');b=files[path]
   require(var['bytes']==len(b) and HASH.fullmatch(var['sha256']) and var['sha256']==sha(b),'asset integrity mismatch')
   with Image.open(io.BytesIO(b)) as im:
    require(im.size==(var['width'],var['height']) and im.format=={'webp':'WEBP','png':'PNG','avif':'AVIF','jpeg':'JPEG'}.get(var['format']),'asset dimension/format mismatch')
    im.verify()
   total+=len(b)
 require(total==v['assetBytesTotal'] and total<=MAX,'declared asset bytes mismatch')
 require(set(files)-paths<= {'manifest.json','README.txt','README.md','private-provenance.json','cover-update.json'},'unexpected file in archive')
 return m,paths
def zip_bytes(files):
 out=io.BytesIO()
 with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_STORED) as z:
  for n,b in sorted(files.items()):
   zi=zipfile.ZipInfo(n,(1980,1,1,0,0,0));zi.compress_type=zipfile.ZIP_STORED;zi.external_attr=0o100644<<16;z.writestr(zi,b)
 return out.getvalue()
def replacement(old_zip,master,output,expected_sha,approved,limit=MAX):
 require(approved is True,'cover approval missing');require(type(limit) is int and 0<limit<=MAX,'bad budget')
 old_zip,master,output=map(Path,(old_zip,master,output))
 require(output.resolve() not in (old_zip.resolve(),master.resolve()),'must not overwrite old package or master')
 raw=master.read_bytes();require(HASH.fullmatch(expected_sha) and sha(raw)==expected_sha,'cover master hash mismatch')
 require(master.suffix.lower()=='.png','cover master must be PNG')
 with Image.open(io.BytesIO(raw)) as im:
  require(im.format=='PNG' and getattr(im,'n_frames',1)==1 and im.width*im.height<=40_000_000,'invalid cover PNG');im.verify()
 with Image.open(io.BytesIO(raw)) as im:
  require(im.mode=='RGB' and 'transparency' not in im.info,'cover must be opaque RGB master')
  profile=im.info.get('icc_profile')
  if profile:
   try: ref=ImageCms.profileToProfile(im,ImageCms.ImageCmsProfile(io.BytesIO(profile)),ImageCms.createProfile('sRGB'),outputMode='RGB')
   except (ImageCms.PyCMSError,OSError,ValueError) as e:raise BuildError('invalid cover ICC') from e
   color='embedded-icc-converted-to-srgb'
  else:
   require('gamma' not in im.info or 'srgb' in im.info or abs(float(im.info['gamma'])-.45455)<.015,'nonstandard unprofiled gamma')
   ref=im.copy();color='srgb-assumed-for-unprofiled-png'
 files=archive_read(old_zip);m,paths=validate_assets(files)
 v=m['volumes'][0];p=v['pages'][0];old=p['variants'][0]
 chosen=None
 for q in (93,92,90,88):
  newfiles=dict(files);newmanifest=copy.deepcopy(m);nv=newmanifest['volumes'][0];np=nv['pages'][0]
  buf=io.BytesIO();ref.save(buf,format='WEBP',quality=q,method=4);b=buf.getvalue();digest=sha(b);w,h=ref.size
  path=f"media/{nv['id']}/{np['id']}-{digest[:16]}.webp"
  require(path not in paths-{old['path']},'cover path collision')
  del newfiles[old['path']];newfiles[path]=b
  var={'path':path,'format':'webp','width':w,'height':h,'bytes':len(b),'sha256':digest}
  np['variants']=[var];nv['assetBytesTotal']=nv['assetBytesTotal']-old['bytes']+len(b)
  newfiles['manifest.json']=dump(newmanifest)
  meta={'schemaVersion':1,'sourceSha256':expected_sha,'sourceGitBlobSha':gitsha(raw),'previousWebpSha256':old['sha256'],'newVariant':var,'quality':q,'psnrRgbDb':round(quality_metric(ref,b)[1],3),'colorPolicy':color,'visualReviewRequired':True,'unchangedOtherAssets':len(paths)-1}
  newfiles['cover-update.json']=dump(meta)
  if 'private-provenance.json' in newfiles:
   prov=json.loads(newfiles['private-provenance.json']);pr=prov['pages'][0]
   require(pr['type']=='cover','provenance cover mismatch')
   pr.update({'source_kind':'canonical-png','source_sha256':expected_sha,'source_sha256_kind':'file','master_git_blob_sha':gitsha(raw),'pdf_embedded_codec':None,'width':w,'height':h,'path':path,'mime_type':'image/webp','bytes':len(b),'sha256':digest,'quality':q,'psnr_rgb_db':meta['psnrRgbDb']})
   prov['asset_total_bytes']=nv['assetBytesTotal']
   prov['source_pdf_note']='Prior official PDF is provenance for remaining embedded pages; replacement cover uses approved canonical PNG.'
   for r,item in zip(prov['pages'],nv['pages']):
    r['path']=item['variants'][0]['path']
   newfiles['private-provenance.json']=dump(prov)
  if sum(len(x) for x in newfiles.values())>limit:continue
  z=zip_bytes(newfiles)
  if len(z)>limit:continue
  newm,newpaths=validate_assets(newfiles)
  require(newm['volumes'][0]['pages'][1:]==m['volumes'][0]['pages'][1:],'other page metadata changed')
  require(all(newfiles[n]==files[n] for n in paths-{old['path']}),'other image bytes changed')
  chosen=z,meta,newm;break
 require(chosen is not None,'cover update exceeds budget; no output')
 z,meta,newm=chosen
 if output.exists():require(output.read_bytes()==z,'output already exists with different bytes')
 else:
  output.parent.mkdir(parents=True,exist_ok=True)
  fd,tmp=tempfile.mkstemp(dir=output.parent)
  try:
   with os.fdopen(fd,'wb') as f:f.write(z)
   os.replace(tmp,output)
  finally:
   if os.path.exists(tmp):os.unlink(tmp)
 validate_assets(archive_read(output))
 return {**meta,'zipBytes':len(z),'zipSha256':sha(z),'marginBytes':limit-len(z),'allAssetsBytes':newm['volumes'][0]['assetBytesTotal'],'pageCount':len(newm['volumes'][0]['pages'])}
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__)
 p.add_argument('--input',type=Path,required=True);p.add_argument('--master',type=Path,required=True);p.add_argument('--output',type=Path,required=True);p.add_argument('--expected-sha256',required=True);p.add_argument('--approved',action='store_true');p.add_argument('--limit-bytes',type=int,default=MAX)
 args=p.parse_args()
 try:print(json.dumps(replacement(args.input,args.master,args.output,args.expected_sha256,args.approved,args.limit_bytes),indent=2))
 except (BuildError,ValueError,OSError,zipfile.BadZipFile) as e:print('ERROR:',e,file=__import__('sys').stderr);raise SystemExit(1)

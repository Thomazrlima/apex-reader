import copy, io, json, tempfile, unittest
from pathlib import Path
from PIL import Image,ImageDraw,PngImagePlugin
import apex_assets as a
class TestAssets(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.r=Path(self.tmp.name);self.src=self.r/'masters';self.src.mkdir();self.cfg=self.r/'config.json';self.out=self.r/'release';self.cache=self.r/'cache'
  pages=[]
  for i,kind in enumerate(['cover','frontmatter','story','spread','backcover'],1):
   name=f'{i}.png';f=self.src/name;im=Image.new('RGB',(160+i,240),(220,i*25,200));d=ImageDraw.Draw(im);d.rectangle((15,30,100,180),outline=(0,0,0),width=i);d.text((20,40),str(i),fill='black');im.save(f)
   p={'id':f'p-{i}','ordinal':i,'kind':kind,'layout':'pairable' if kind=='story' else 'singleton','displayNumber':i-2 if kind in ('story','spread') else None,'alt':'Synthetic fixture '+str(i),'source':name,'sourceSha256':a.sha(f.read_bytes()),'approved':True}
   if kind in ('story','spread'):p['chapterId']='c-1'
   pages.append(p)
  self.c={'editionId':'test-edition','mode':'fixture','volume':{'id':'v-1','title':'Fixture','ordinal':1},'chapters':[{'id':'c-1','title':'Chapter'}],'pages':pages}
 def test_webp_story(self):
  page=self.c['pages'][2]
  f=self.src/'3.webp'
  with Image.open(self.src/'3.png') as im: im.save(f,lossless=True)
  page.update(source=f.name,sourceSha256=a.sha(f.read_bytes()))
  _,report=self.run_build()
  self.assertEqual(report['pages'][2]['format'],'webp')
  self.assertEqual(a.sha(f.read_bytes()),page['sourceSha256'])
 def test_webp_rejects_disguised_png_and_animation(self):
  f=self.src/'3.webp'
  page=self.c['pages'][2]
  f.write_bytes((self.src/'3.png').read_bytes())
  page.update(source=f.name,sourceSha256=a.sha(f.read_bytes()))
  with self.assertRaises(a.BuildError): a.load_source(self.src,page)
  Image.new('RGB',(32,32),'red').save(f,save_all=True,append_images=[Image.new('RGB',(32,32),'blue')])
  page.update(sourceSha256=a.sha(f.read_bytes()))
  with self.assertRaises(a.BuildError): a.load_source(self.src,page)
 def tearDown(self):self.tmp.cleanup()
 def run_build(self,config=None,**kw):
  self.cfg.write_bytes(a.dump(config or self.c));return a.prepare(self.cfg,self.src,self.out,**kw)
 def bad(self,edit,pattern):
  c=copy.deepcopy(self.c);edit(c);self.assertRaisesRegex(a.BuildError,pattern,self.run_build,c);self.assertFalse(self.out.exists())
 def test_build_deterministic_cache(self):
  before={f.name:f.read_bytes() for f in self.src.iterdir()}
  p,r=self.run_build(cache=self.cache);p2,r2=self.run_build(cache=self.cache);self.assertEqual(p,p2);self.assertEqual(r2['cacheHits'],5)
  data=json.loads((p/'manifest.json').read_bytes());v=data['volumes'][0];self.assertEqual(v['assetBudgetBytes'],50_000_000);self.assertEqual(v['pages'][3]['layout'],'singleton');self.assertEqual(v['chapters'][0]['firstPageId'],'p-3')
  self.assertEqual(sum(f.stat().st_size for f in p.rglob('*') if f.is_file()),r['totalBytes'])
  self.assertEqual(v['assetBytesTotal'],r['imagesBytes']);self.assertFalse(any('source' in str(x) for x in v['pages']))
  self.assertEqual(before,{f.name:f.read_bytes() for f in self.src.iterdir()})
 def test_explicit_extended_budget(self):
  p,r=self.run_build(limit=60_000_000);v=json.loads((p/'manifest.json').read_bytes())['volumes'][0]
  self.assertEqual(v['assetBudgetBytes'],60_000_000);self.assertEqual(r['limitBytes'],60_000_000)
  self.assertRaisesRegex(a.BuildError,'invalid budget',self.run_build,limit=60_000_001)
 def test_unapproved(self):self.bad(lambda c:c['pages'][2].update(approved=False),'unapproved')
 def test_order(self):self.bad(lambda c:c['pages'][2].update(ordinal=7),'sequence')
 def test_duplicate_page(self):self.bad(lambda c:c['pages'][2].update(id='p-2'),'duplicate')
 def test_duplicate_path(self):self.bad(lambda c:c['pages'][2].update(source='2.png'),'duplicate master path')
 def test_path_traversal(self):self.bad(lambda c:c['pages'][2].update(source='../other.png'),'unsafe source')
 def test_missing(self):self.bad(lambda c:c['pages'][2].update(source='missing.png'),'missing source')
 def test_symlink(self):
  (self.src/'link.png').symlink_to(self.src/'3.png');self.bad(lambda c:c['pages'][2].update(source='link.png'),'symlink')
 def test_wrong_mime(self):
  f=self.src/'3.png';Image.new('RGB',(10,10),'red').save(f,format='JPEG')
  self.bad(lambda c:c['pages'][2].update(sourceSha256=a.sha(f.read_bytes())),'wrong MIME')
 def test_hash(self):self.bad(lambda c:c['pages'][2].update(sourceSha256='a'*64),'hash mismatch')
 def test_duplicates_decoded(self):
  f=self.src/'3.png';im=Image.open(self.src/'2.png');meta=PngImagePlugin.PngInfo();meta.add_text('different','encoding');im.save(f,pnginfo=meta)
  self.bad(lambda c:c['pages'][2].update(sourceSha256=a.sha(f.read_bytes())),'duplicate decoded')
 def test_budget_fail_atomic(self):
  self.assertRaisesRegex(a.BuildError,'budget exceeded',self.run_build,limit=1000);self.assertFalse(self.out.exists())
 def test_invalid_icc(self):
  f=self.src/'3.png';Image.new('RGB',(12,12),'red').save(f,icc_profile=b'incorrect')
  self.bad(lambda c:c['pages'][2].update(sourceSha256=a.sha(f.read_bytes())),'ICC')
 def test_alpha_is_explicit(self):
  f=self.src/'3.png';Image.new('RGBA',(22,32),(1,2,3,150)).save(f)
  self.c['pages'][2]['sourceSha256']=a.sha(f.read_bytes());p,r=self.run_build()
  self.assertTrue(r['visualReviewRequired']);self.assertTrue(r['pages'][2]['transparencyFlattenedOnWhite'])
  self.assertEqual(r['pages'][2]['format'],'webp');self.assertGreater(r['marginBytes'],0)
 def test_cover_wrong(self):self.bad(lambda c:c['pages'][0].update(kind='frontmatter'),'leading cover')
 def test_nonstory_layout(self):self.bad(lambda c:c['pages'][0].update(layout='pairable'),'singleton')
 def test_display_number(self):self.bad(lambda c:c['pages'][3].update(displayNumber=4),'display numbers')
 def test_corrupt_cache_recovers(self):
  p,_=self.run_build(cache=self.cache)
  for f in self.cache.glob('*.webp'):f.write_bytes(b'broken')
  p2,r=self.run_build(cache=self.cache);self.assertEqual(p,p2);self.assertEqual(r['cacheHits'],0)
 def test_existing_tampered_release_refused(self):
  p,_=self.run_build();next(p.rglob('*.webp')).write_bytes(b'corrupt')
  self.assertRaisesRegex(a.BuildError,'release asset mismatch',self.run_build)
 def test_optimize_under_limit(self):
  p,r=self.run_build();target=r['totalBytes']-20
  p2,r2=self.run_build(limit=target);self.assertLessEqual(r2['totalBytes'],target);self.assertNotEqual(p,p2)
if __name__=='__main__':unittest.main()

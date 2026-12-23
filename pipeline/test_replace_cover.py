import io,json,tempfile,unittest,zipfile
from pathlib import Path
from PIL import Image,ImageDraw
from apex_assets import sha,prepare,BuildError
from create_fixture import generate
from replace_cover import replacement,archive_read,validate_assets,zip_bytes
class CoverUpdateTests(unittest.TestCase):
 def setUp(self):
  self.tmp=tempfile.TemporaryDirectory();self.root=Path(self.tmp.name);fixture=self.root/'fixture';generate(fixture)
  release,_=prepare(fixture/'config.json',fixture/'masters',self.root/'output')
  files={str(p.relative_to(release)):p.read_bytes() for p in release.rglob('*') if p.is_file()}
  self.old=self.root/'old.zip';self.old.write_bytes(zip_bytes(files))
  self.master=self.root/'new.png';im=Image.new('RGB',(420,630),(200,175,145));d=ImageDraw.Draw(im);d.text((30,35),'New synthetic cover only',fill='black');im.save(self.master);self.digest=sha(self.master.read_bytes());self.new=self.root/'new.zip'
 def tearDown(self):self.tmp.cleanup()
 def test_only_cover_updated_and_deterministic(self):
  r=replacement(self.old,self.master,self.new,self.digest,True)
  old=archive_read(self.old);new=archive_read(self.new)
  om,op=validate_assets(old);nm,np=validate_assets(new)
  oldcover=om['volumes'][0]['pages'][0]['variants'][0]['path'];newcover=nm['volumes'][0]['pages'][0]['variants'][0]['path']
  self.assertNotEqual(oldcover,newcover)
  self.assertEqual(om['volumes'][0]['pages'][1:],nm['volumes'][0]['pages'][1:])
  for p in op-{oldcover}:self.assertEqual(old[p],new[p])
  self.assertEqual(r['unchangedOtherAssets'],5);self.assertTrue(r['visualReviewRequired'])
  second=replacement(self.old,self.master,self.new,self.digest,True);self.assertEqual(r,second)
  self.assertEqual(self.digest,sha(self.master.read_bytes()))
 def test_missing_approval(self):
  with self.assertRaisesRegex(BuildError,'approval'):replacement(self.old,self.master,self.new,self.digest,False)
  self.assertFalse(self.new.exists())
 def test_source_hash(self):
  with self.assertRaisesRegex(BuildError,'hash mismatch'):replacement(self.old,self.master,self.new,'a'*64,True)
 def test_tampered_other(self):
  f=archive_read(self.old);name=next(k for k in f if k.endswith('.webp'));f[name]=b'bad';self.old.write_bytes(zip_bytes(f))
  with self.assertRaisesRegex(BuildError,'integrity mismatch'):replacement(self.old,self.master,self.new,self.digest,True)
  self.assertFalse(self.new.exists())
 def test_over_budget(self):
  with self.assertRaisesRegex(BuildError,'exceeds budget'):replacement(self.old,self.master,self.new,self.digest,True,100)
  self.assertFalse(self.new.exists())
 def test_output_existing(self):
  self.new.write_bytes(b'keep')
  with self.assertRaisesRegex(BuildError,'output already exists'):replacement(self.old,self.master,self.new,self.digest,True)
  self.assertEqual(self.new.read_bytes(),b'keep')
 def test_bad_zip_path(self):
  f=archive_read(self.old);f['../escape.webp']=b'bad';self.old.write_bytes(zip_bytes(f))
  with self.assertRaisesRegex(BuildError,'unsafe'):replacement(self.old,self.master,self.new,self.digest,True)
 def test_no_overwrite_input(self):
  with self.assertRaisesRegex(BuildError,'must not overwrite'):replacement(self.old,self.master,self.old,self.digest,True)
if __name__=='__main__':unittest.main()

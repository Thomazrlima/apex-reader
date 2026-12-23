import copy, json, sys, tempfile, unittest, shutil
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from urllib.request import urlopen
from urllib.error import HTTPError
import package_fixture as p
from approved_fonts import FONT_PINS
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"pipeline"))
import test_assets
class TestPackaging(unittest.TestCase):
    def setUp(self):
        self.fixture=test_assets.TestAssets();self.fixture.setUp()
        self.media,_=self.fixture.run_build()
        self.schema=json.loads((ROOT/"assets/schema/manifest.schema.json").read_bytes())
        self.out=self.fixture.r/"output"
        self.frontend=self.fixture.r/"frontend"
        self.frontend.mkdir()
        for f in p.APP_FILES:shutil.copyfile(ROOT/"frontend"/f,self.frontend/f)
        for name in FONT_PINS:
            src=ROOT/"frontend"/name
            if src.is_file():dest=self.frontend/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dest)
    def tearDown(self):self.fixture.tearDown()
    def run_build(self):return p.bundle(self.frontend,self.media,self.schema,self.out)
    def edit(self,modify):
        path=self.media/"manifest.json";d=json.loads(path.read_bytes());modify(d);path.write_bytes(p.canonical(d))
    def test_repeat_and_hashes(self):
        dst=self.run_build();self.assertEqual(dst,self.run_build())
        release=json.loads((dst/"release.json").read_bytes())
        headers=(dst/"_headers").read_text()
        self.assertIn("font-src 'self'",headers);self.assertIn("form-action 'none'",headers);self.assertIn("immutable",headers)
        if "fonts/" in (dst/"styles.css").read_text():self.assertTrue(all((dst/name).is_file() for name in FONT_PINS))
        self.assertEqual(release["mode"],"fixture")
        self.assertEqual(dst.name,release["releaseId"])
        self.assertEqual(p.inventory(dst),set(release["files"])|{"release.json"})
        for f,v in release["files"].items():
            b=(dst/f).read_bytes();self.assertEqual(p.sha(b),v["sha256"]);self.assertEqual(len(b),v["bytes"])
        self.assertEqual((dst/"manifest.json").read_bytes(),(dst/"manifest.fixture.json").read_bytes())
    def test_private_mode(self):
        self.edit(lambda d:d.update(mode="published"))
        with self.assertRaisesRegex(ValueError,"fixture only"):self.run_build()
    def test_extra_asset(self):
        (self.media/"unapproved.txt").write_text("synthetic")
        with self.assertRaisesRegex(ValueError,"unexpected"):self.run_build()
    def test_secret(self):
        (self.frontend/"app.mjs").write_text("const key='ghp_"+("a"*30)+"';")
        with self.assertRaisesRegex(ValueError,"unsafe"):self.run_build()
    def test_hash(self):
        next(self.media.rglob("*.webp")).write_bytes(b"bad")
        with self.assertRaisesRegex(ValueError,"hash"):self.run_build()
    def test_budget_declaration(self):
        self.edit(lambda d:d["volumes"][0].update(assetBytesTotal=123))
        with self.assertRaisesRegex(ValueError,"budget"):self.run_build()
    def test_symlink(self):
        f=self.frontend/"styles.css";f.unlink();f.symlink_to(ROOT/"frontend"/"styles.css")
        with self.assertRaisesRegex(ValueError,"symlink|outside"):self.run_build()
    def test_existing_tamper(self):
        dst=self.run_build();(dst/"app.mjs").write_text("bad")
        with self.assertRaisesRegex(ValueError,"output mismatch"):self.run_build()
    def test_frontend_extras_not_copied(self):
        (self.frontend/"private.txt").write_text("synthetic private marker")
        self.assertFalse((self.run_build()/"private.txt").exists())
    def test_local_http_optional(self):
        dst=self.run_build()
        try:
            server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=dst))
        except OSError as e:self.skipTest("Local loopback bind unavailable: "+str(e))
        thread=Thread(target=server.serve_forever,daemon=True);thread.start()
        try:
            base="http://127.0.0.1:"+str(server.server_port)
            for f in ["index.html","app.mjs","styles.css","manifest.fixture.json","release.json",next(dst.rglob("*.webp")).relative_to(dst).as_posix()]+[name for name in FONT_PINS if (dst/name).is_file()]:
                with urlopen(base+"/"+f,timeout=2) as res:
                    self.assertEqual(res.status,200);self.assertEqual(res.read(),(dst/f).read_bytes())
            with self.assertRaises(HTTPError) as e:urlopen(base+"/private.txt",timeout=2)
            self.assertEqual(e.exception.code,404)
        finally:server.shutdown();server.server_close();thread.join()
if __name__=="__main__":unittest.main()

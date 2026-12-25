import copy, json, sys, tempfile, unittest, zipfile, shutil
from pathlib import Path
import package_approved as p
from approved_fonts import FONT_PINS
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/"pipeline"))
import test_assets
class TestApproved(unittest.TestCase):
    def setUp(self):
        self.t=test_assets.TestAssets();self.t.setUp();cfg=copy.deepcopy(self.t.c);cfg["mode"]="published"
        self.media,_=self.t.run_build(cfg)
        self.schema=json.loads((ROOT/"assets/schema/manifest.schema.json").read_bytes())
        self.out=self.t.r/"prepared"
        self.frontend=ROOT/"frontend"
        d=json.loads((self.media/"manifest.json").read_bytes());v=d["volumes"][0]
        self.approval={"editionId":"synthetic-local","volumes":[{"volumeId":v["id"],"ordinal":v["ordinal"],"sourceEditionId":d["editionId"],"manifestSha256":p.sha((self.media/"manifest.json").read_bytes()),"bundleSha256":None}]}
    def tearDown(self):self.t.tearDown()
    def go(self,approval=None,bundles=None,ack=p.ACK):
        return p.prepare(self.frontend,bundles or [self.media],approval or self.approval,self.schema,self.out,ack)
    def rewrite(self,fn):
        f=self.media/"manifest.json";d=json.loads(f.read_bytes());fn(d);f.write_bytes(p.canonical(d));self.approval["volumes"][0]["manifestSha256"]=p.sha(f.read_bytes())
    def test_valid(self):
        (self.media/"private-provenance.json").write_text('synthetic private marker')
        dest=self.go();self.assertEqual(dest,self.go());self.assertFalse((dest/"private-provenance.json").exists());self.assertFalse((dest/"manifest.fixture.json").exists())
        self.assertTrue(any(x in (dest/"app.mjs").read_text() for x in ("fetch('manifest.json'","manifestRequest('?edition=published')")))
        self.assertTrue(json.loads((dest/"release.json").read_bytes())["manualDeploymentApprovalRequired"])
    def test_cover_swap_preserves_progress(self):
        from PIL import Image
        first=self.go();old=json.loads((first/"manifest.json").read_bytes());old_version=json.loads((first/"release.json").read_bytes())["releaseId"]
        cfg=copy.deepcopy(self.t.c);cfg["mode"]="published"
        cover=self.t.src/cfg["pages"][0]["source"]
        with Image.open(cover) as im:changed=im.convert("RGB");changed.putpixel((0,0),(0,0,0))
        changed.save(cover);cfg["pages"][0]["sourceSha256"]=p.sha(cover.read_bytes())
        second,_=self.t.run_build(cfg);self.media=second
        self.approval["volumes"][0]["manifestSha256"]=p.sha((second/"manifest.json").read_bytes())
        newer=self.go();new=json.loads((newer/"manifest.json").read_bytes());new_version=json.loads((newer/"release.json").read_bytes())["releaseId"]
        self.assertNotEqual(old_version,new_version)
        self.assertEqual(old["editionId"],new["editionId"])
        self.assertEqual([v["id"] for v in old["volumes"]],[v["id"] for v in new["volumes"]])
        self.assertEqual([q["id"] for q in old["volumes"][0]["pages"]],[q["id"] for q in new["volumes"][0]["pages"]])
        self.assertEqual(old["volumes"][0]["chapters"],new["volumes"][0]["chapters"])
        self.assertNotEqual(old["volumes"][0]["pages"][0]["variants"][0]["sha256"],new["volumes"][0]["pages"][0]["variants"][0]["sha256"])
        self.assertEqual(old["volumes"][0]["pages"][1:],new["volumes"][0]["pages"][1:])
    def test_optional_progress_id_schema(self):
        self.approval["progressId"]="stable-series-key"
        self.schema=copy.deepcopy(self.schema);self.schema["properties"].pop("progressId",None)
        with self.assertRaisesRegex(ValueError,"schema does not support"):self.go()
        self.schema=copy.deepcopy(self.schema);self.schema["properties"]["progressId"]={"type":"string","pattern":"^[a-z0-9][a-z0-9-]{0,79}$"}
        dest=self.go();manifest=json.loads((dest/"manifest.json").read_bytes())
        self.assertEqual(manifest["progressId"],"stable-series-key")
        self.assertEqual(manifest["editionId"],self.approval["editionId"])
        self.assertNotIn("releaseId",manifest)
        self.assertIn("releaseId",json.loads((dest/"release.json").read_bytes()))
    def test_two_volumes(self):
        cfg=copy.deepcopy(self.t.c);cfg["mode"]="published";cfg["editionId"]="synthetic-second";cfg["volume"].update(id="v-2",ordinal=2)
        second,_=self.t.run_build(cfg);raw=(second/"manifest.json").read_bytes()
        self.approval["volumes"].append({"volumeId":"v-2","ordinal":2,"sourceEditionId":"synthetic-second","manifestSha256":p.sha(raw),"bundleSha256":None})
        dest=self.go(bundles=[self.media,second]);manifest=json.loads((dest/"manifest.json").read_bytes())
        self.assertEqual([v["id"] for v in manifest["volumes"]],["v-1","v-2"])
    def test_manifest_private_path(self):
        self.rewrite(lambda d:d["volumes"][0]["pages"][0].update(alt="/home/private/notes"))
        with self.assertRaisesRegex(ValueError,"possible private"):self.go()
    def test_new_frontend_adapter(self):
        source=self.t.r/"code"/"frontend";source.mkdir(parents=True)
        for f in p.APP_FILES:shutil.copyfile(self.frontend/f,source/f)
        for name in FONT_PINS:
            src=self.frontend/name
            if src.is_file():dest=source/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dest)
        (source/"app.mjs").write_text("const source=manifestRequest(location.search);")
        self.frontend=source
        dest=self.go()
        self.assertIn("manifestRequest('?edition=published')",(dest/"app.mjs").read_text())
        self.assertFalse((dest/"manifest.fixture.json").exists())
    def test_zip(self):
        z=self.t.r/"bundle.zip"
        with zipfile.ZipFile(z,"w") as f:
            for k in self.media.rglob("*"):
                if k.is_file():f.write(k,k.relative_to(self.media))
        self.approval["volumes"][0]["bundleSha256"]=p.sha(z.read_bytes())
        self.assertTrue(self.go(bundles=[z]).is_dir())
    def test_zip_traversal(self):
        z=self.t.r/"bad.zip"
        with zipfile.ZipFile(z,"w") as f:f.writestr("../outside","test")
        self.approval["volumes"][0]["bundleSha256"]=p.sha(z.read_bytes())
        with self.assertRaisesRegex(ValueError,"unsafe zip"):self.go(bundles=[z])
    def test_ack(self):
        with self.assertRaisesRegex(ValueError,"acknowledgement"):self.go(ack="yes")
    def test_unapproved_hash(self):
        self.approval["volumes"][0]["manifestSha256"]="0"*64
        with self.assertRaisesRegex(ValueError,"not approved"):self.go()
    def test_tampered_image(self):
        next(self.media.rglob("*.webp")).write_bytes(b"synthetic bad")
        with self.assertRaisesRegex(ValueError,"hash/bytes"):self.go()
    def test_mode(self):
        self.rewrite(lambda d:d.update(mode="fixture"))
        with self.assertRaisesRegex(ValueError,"edition mismatch"):self.go()
    def test_order(self):
        self.rewrite(lambda d:d["volumes"][0]["pages"][1].update(ordinal=4))
        with self.assertRaisesRegex(ValueError,"page order"):self.go()
    def test_extra_file(self):
        (self.media/"unapproved.txt").write_text("synthetic")
        with self.assertRaisesRegex(ValueError,"unexpected"):self.go()
    def test_duplicate_volume(self):
        self.approval["volumes"].append({**self.approval["volumes"][0],"ordinal":2})
        with self.assertRaisesRegex(ValueError,"duplicate"):self.go(bundles=[self.media,self.media])
    def test_output_git(self):
        self.out.mkdir();(self.out/".git").mkdir()
        with self.assertRaisesRegex(ValueError,"outside Git"):self.go()
    def test_footer_roundtrip_and_integrity(self):
        from PIL import Image
        manifest=json.loads((self.media/"manifest.json").read_bytes());v=manifest["volumes"][0]
        page=next(x for x in v["pages"] if x["kind"]=="story")
        a=page["variants"][0]
        self.assertEqual(len(page["variants"]),1)
        buf=p.io.BytesIO();Image.new("RGB",(12,12),(255,255,255)).save(buf,format="WEBP",lossless=True)
        blob=buf.getvalue();h=p.sha(blob);rel="media/"+v["id"]+"/footer-"+h[:20]+".webp"
        (self.media/rel).write_bytes(blob)
        footer={"path":rel,"sha256":h,"bytes":len(blob),"width":12,"height":12,"canvasWidth":a["width"],"canvasHeight":a["height"],"x":a["width"]-12,"y":a["height"]-12,"sourceSha256":a["sha256"]}
        def add(d):
            w=d["volumes"][0];w["assetBytesTotal"]+=len(blob)
            next(x for x in w["pages"] if x["id"]==page["id"])["footer"]=footer
        self.rewrite(add)
        dest=self.go();self.assertEqual((dest/rel).read_bytes(),blob)
        self.rewrite(lambda d:next(x for x in d["volumes"][0]["pages"] if x.get("footer"))["footer"].update(sourceSha256="0"*64))
        with self.assertRaisesRegex(ValueError,"footer source"):self.go()
    def test_budget(self):
        self.rewrite(lambda d:d["volumes"][0].update(assetBytesTotal=1))
        with self.assertRaisesRegex(ValueError,"budget"):self.go()
if __name__=="__main__":unittest.main()

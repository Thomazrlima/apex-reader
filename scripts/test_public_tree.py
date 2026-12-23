import subprocess,tempfile,unittest
from pathlib import Path
from check_public_tree import check
class TestGuard(unittest.TestCase):
    def setUp(self):
        self.t=tempfile.TemporaryDirectory();self.root=Path(self.t.name);subprocess.run(["git","init","-q",self.t.name],check=True)
    def tearDown(self):self.t.cleanup()
    def add(self,name,data):
        p=self.root/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
        subprocess.run(["git","-C",self.t.name,"add","-f",name],check=True)
    def test_known_private_names(self):
        for name in ["approval-private.json","private-provenance.json","cover-update.json","report.json","release.json","Private/note.txt"]:
            self.add(name,b"synthetic")
        self.assertEqual(len(check(self.root)),6)
    def test_staged_secret_not_worktree(self):
        self.add("notes.txt",b"ghp_"+b"a"*36)
        (self.root/"notes.txt").write_text("clean working copy")
        self.assertTrue(any("credential" in x for x in check(self.root)))
    def test_renamed_binary(self):
        self.add("harmless.txt",b"%PDF-1.4 synthetic")
        self.assertTrue(any("Binary" in x for x in check(self.root)))
    def test_synthetic_documents(self):
        self.add("README.md",b"Example without actual credentials.")
        self.add("src/main.js",b"const a = 1;")
        self.assertEqual(check(self.root),[])
    def test_index_symlink(self):
        (self.root/"link.txt").symlink_to("README.md")
        subprocess.run(["git","-C",self.t.name,"add","link.txt"],check=True)
        self.assertTrue(any("Non-regular" in x for x in check(self.root)))
if __name__=="__main__":unittest.main()

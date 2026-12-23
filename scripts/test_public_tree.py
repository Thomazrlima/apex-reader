import subprocess,tempfile,unittest
from pathlib import Path
from check_public_tree import check, APPROVED_WORKFLOW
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
    def workflow_bytes(self):
        return (Path(__file__).resolve().parents[1]/APPROVED_WORKFLOW).read_bytes()
    def test_reviewed_validation_workflow(self):
        self.add(APPROVED_WORKFLOW,self.workflow_bytes())
        self.assertEqual(check(self.root),[])
    def test_other_workflow_even_with_reviewed_bytes(self):
        self.add(".github/workflows/deploy.yml",self.workflow_bytes())
        self.assertTrue(any("Unapproved tracked workflow" in x for x in check(self.root)))
    def test_modified_validation_workflow(self):
        self.add(APPROVED_WORKFLOW,self.workflow_bytes()+b"\n# unreviewed change\n")
        self.assertTrue(any("reviewed pin" in x for x in check(self.root)))
    def test_modified_workflow_secret_and_write_permissions(self):
        self.add(APPROVED_WORKFLOW,self.workflow_bytes().replace(b"contents: read",b"contents: write")+b"\n# ghp_"+b"a"*36)
        failures=check(self.root)
        self.assertTrue(any("reviewed pin" in x for x in failures))
        self.assertTrue(any("credential" in x for x in failures))
    def test_workflow_staged_content_not_worktree(self):
        reviewed=self.workflow_bytes()
        self.add(APPROVED_WORKFLOW,reviewed+b"\n# changed\n")
        (self.root/APPROVED_WORKFLOW).write_bytes(reviewed)
        self.assertTrue(any("reviewed pin" in x for x in check(self.root)))
    def test_workflow_case_sensitive_path(self):
        self.add(".github/workflows/Reader-validation.yml",self.workflow_bytes())
        self.assertTrue(any("Unapproved tracked workflow" in x for x in check(self.root)))
if __name__=="__main__":unittest.main()

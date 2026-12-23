import hashlib,unittest
from unittest.mock import patch
from approved_fonts import add_fonts
class TestFonts(unittest.TestCase):
    def test_legacy_css(self):
        p={"styles.css":b"body{font-family:sans-serif}"};add_fonts(p,lambda n:None);self.assertEqual(len(p),1)
    def test_unreviewed_font(self):
        with self.assertRaisesRegex(ValueError,"unapproved"):add_fonts({"styles.css":b"src:url(fonts/unknown.woff2)"},lambda n:b"bad")
    def test_pinned_and_tampered(self):
        blob=b"synthetic font";license=b"synthetic license"
        def h(b):return hashlib.sha1(b"blob "+str(len(b)).encode()+b"\0"+b).hexdigest()
        files={"fonts/test.woff2":blob,"fonts/OFL-Poppins.txt":license}
        with patch("approved_fonts.FONT_PINS",{k:h(v) for k,v in files.items()}):
            p={"styles.css":b"src:url(fonts/test.woff2)"};add_fonts(p,files.__getitem__);self.assertEqual(p["fonts/test.woff2"],blob);self.assertEqual(p["fonts/OFL-Poppins.txt"],license)
            files["fonts/test.woff2"]=b"bad"
            with self.assertRaisesRegex(ValueError,"hash"):add_fonts({"styles.css":b"src:url(fonts/test.woff2)"},files.__getitem__)
if __name__=="__main__":unittest.main()

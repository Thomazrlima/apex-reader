"""Exact redistributable font allowlist; review pins and OFL before updates."""
import hashlib,re
FONT_PINS={
 "fonts/poppins-latin-400.woff2":"b69e0091c26c46151996a7feec95515567f95ac2",
 "fonts/poppins-latin-500.woff2":"c6603368bf147d85b919d0ce9766bff0a73959d0",
 "fonts/poppins-latin-600.woff2":"921e962b91ded5f8574b8605d1e0b2af1294189f",
 "fonts/poppins-latin-700.woff2":"bf022fc77e764ee16a6d45fae8ed5016110ca2fc",
 "fonts/OFL-Poppins.txt":"76df3b565672e3248a5715339d092d4cb6c75019",
}
def valid_font(path,blob):
    return path in FONT_PINS and hashlib.sha1(b"blob "+str(len(blob)).encode()+b"\0"+blob).hexdigest()==FONT_PINS[path]
def add_fonts(payload,read):
    # Only known local CSS references; no arbitrary font or remote URL.
    css=payload["styles.css"].decode("utf-8")
    refs=set(re.findall(r"url\(['\"]?(fonts/[^)'\"]+)",css))
    if not refs:return
    if not refs<=set(FONT_PINS)-{"fonts/OFL-Poppins.txt"}:raise ValueError("unapproved font reference")
    for name in refs|{"fonts/OFL-Poppins.txt"}:
        blob=read(name)
        if not valid_font(name,blob):raise ValueError("font hash differs from reviewed pin")
        payload[name]=blob

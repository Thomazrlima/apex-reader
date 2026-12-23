#!/usr/bin/env python3
"""Fail-closed scan of Git index paths, blob kinds and common credential patterns."""
from pathlib import Path
import hashlib
import re
import subprocess
import sys
from approved_fonts import valid_font

MAX_TEXT=2_000_000
# Exact, reviewed read-only synthetic validation workflow; do not broaden this pin.
APPROVED_WORKFLOW=".github/workflows/reader-validation.yml"
APPROVED_WORKFLOW_SHA256="b2ef89cc10db92c0556e67686f01eb0b11dd0315407c08474765103c4b7f4883"
SECRET=re.compile(rb"(?i)(-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16}|sk-[A-Za-z0-9_-]{25,})")
BINARY=(b"%PDF-",b"PK\x03\x04",b"\x89PNG\r\n\x1a\n",b"\xff\xd8\xff",b"GIF87a",b"GIF89a",b"RIFF",b"\x7fELF",b"MZ")
FORBIDDEN_SUFFIX={".png",".jpg",".jpeg",".webp",".avif",".gif",".tiff",".psd",".pdf",".zip",".7z",".rar",".blend",".mp4",".mov",".pem",".key",".p12",".pfx",".crt"}
FORBIDDEN_PART={"private","masters","media","release","dist","build","outputs","releases","cache","node_modules",".venv",".smoke-output"}
PRIVATE_JSON=re.compile(r"^(?:approval(?:[-_].*)?|(?:private[-_])?provenance(?:[-_].*)?|cover[-_]update|release|report(?:[-_].*)?|config[-_]private|credentials(?:[-_].*)?|secrets(?:[-_].*)?)\.json$",re.I)

def git(root,*args):
    return subprocess.check_output(["git","-C",str(root),*args])
def check(root):
    errors=[]
    for record in git(root,"ls-files","--stage","-z").split(b"\0"):
        if not record:continue
        header, raw=record.split(b"\t",1);mode,oid,stage=header.decode("ascii").split()
        item=raw.decode("utf-8",errors="surrogateescape");p=Path(item);parts={s.casefold() for s in p.parts};name=p.name.casefold()
        if stage!="0" or mode not in ("100644","100755"):
            errors.append(f"Non-regular or unresolved index entry: {item}");continue
        if p.suffix.lower() in FORBIDDEN_SUFFIX or parts&FORBIDDEN_PART or (name.startswith(".env") and name!=".env.example"):
            errors.append(f"Forbidden tracked path: {item}")
        if p.suffix.lower()==".svg" and "fixtures" not in parts and item not in ("frontend/flag-es-latam-v2.svg","frontend/flag-en-international.svg"):
            errors.append(f"SVG outside synthetic fixture directory: {item}")
        if PRIVATE_JSON.fullmatch(name) or name.startswith(("credentials-","secret-")):
            errors.append(f"Sensitive tracked path: {item}")
        is_workflow=item.casefold().startswith(".github/workflows/")
        if is_workflow and (item!=APPROVED_WORKFLOW or mode!="100644"):
            errors.append(f"Unapproved tracked workflow: {item}")
        size=int(git(root,"cat-file","-s",oid))
        if size>MAX_TEXT:
            errors.append(f"Large staged blob: {item}");continue
        blob=git(root,"cat-file","blob",oid)
        if is_workflow and item==APPROVED_WORKFLOW and hashlib.sha256(blob).hexdigest()!=APPROVED_WORKFLOW_SHA256:
            errors.append(f"Approved workflow content differs from reviewed pin: {item}")
        if item.startswith("frontend/fonts/") and valid_font(item.removeprefix("frontend/"),blob):continue
        if item=="frontend/flag-es-latam-v2.svg" and hashlib.sha256(blob).hexdigest()!="7a0069ae396f3d3a2693903d6c40be1b5826cc6110f0b608ba007b05e1315fd8":errors.append("Unapproved locale flag")
        if item=="frontend/flag-en-international.svg" and hashlib.sha256(blob).hexdigest()!="1794f68561c763e7f3b7ebd7a2ab985961afb2cc76097f6e6b212ce60e1f3822":errors.append("Unapproved international English flag")
        if blob.startswith(BINARY) or b"\x00" in blob:
            errors.append(f"Binary staged content: {item}");continue
        try:blob.decode("utf-8")
        except UnicodeDecodeError:
            errors.append(f"Non-UTF8 staged content: {item}");continue
        if SECRET.search(blob):
            errors.append(f"Possible credential in staged blob: {item}")
    return errors

if __name__=="__main__":
    root=Path(__file__).resolve().parents[1]
    failures=check(root)
    if failures:
        print("\n".join(failures),file=sys.stderr);sys.exit(1)
    print("Tracked paths and staged blobs passed privacy preflight; manual content review still required.")

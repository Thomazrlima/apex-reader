#!/usr/bin/env python3
"""Package a synthetic static reader candidate; never accepts an actual edition."""
from __future__ import annotations
import argparse, hashlib, json, re, shutil, tempfile
from pathlib import Path
from approved_fonts import add_fonts
from PIL import Image
from jsonschema import Draft202012Validator

APP_FILES=("index.html","styles.css","app.mjs","reader-model.mjs","i18n.mjs","locale-release.mjs","localization-dom.mjs","flag-es-latam-v2.svg","flag-en-international.svg","FLAG-NOTICE.md")
MAX_BYTES=50_000_000
MAX_FILES=20_000
MAX_ASSET=25*1024*1024
SAFE_PATH=re.compile(r"media/[a-z0-9_-]+/[a-z0-9_-]+-([a-f0-9]{16})\.webp")
SECRET=re.compile(rb"(?i)(-----BEGIN [A-Z ]*PRIVATE KEY-----|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16}|sk-[A-Za-z0-9_-]{25,})")
HEADERS=b"""/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
/
  Cache-Control: no-cache, must-revalidate
/index.html
  Cache-Control: no-cache, must-revalidate
/app.mjs
  Cache-Control: no-cache, must-revalidate
/reader-model.mjs
  Cache-Control: no-cache, must-revalidate
/i18n.mjs
  Cache-Control: no-cache, must-revalidate
/locale-release.mjs
  Cache-Control: no-cache, must-revalidate
/localization-dom.mjs
  Cache-Control: no-cache, must-revalidate
/localization/*
  Cache-Control: no-cache, must-revalidate
/styles.css
  Cache-Control: no-cache, must-revalidate
/release.json
  Cache-Control: no-cache, must-revalidate
/manifest.json
  Cache-Control: no-cache, must-revalidate
/manifest.fixture.json
  Cache-Control: no-cache, must-revalidate
/media/*
  Cache-Control: public, max-age=31536000, immutable
"""
def sha(b):return hashlib.sha256(b).hexdigest()
def canonical(d):return (json.dumps(d,sort_keys=True,ensure_ascii=False,separators=(",",":"))+"\n").encode()
def require(ok,msg):
    if not ok:raise ValueError(msg)
def regular(root, rel):
    path=root/rel
    require(path.resolve().is_relative_to(root),"path outside source")
    require(not any(p.is_symlink() for p in [path,*path.parents] if p.is_relative_to(root)),"symlink forbidden")
    require(path.is_file(),"missing whitelisted file: "+rel)
    return path
def inventory(root):
    paths=set()
    for p in root.rglob("*"):
        require(not p.is_symlink(),"symlink forbidden")
        if p.is_file():paths.add(p.relative_to(root).as_posix())
    return paths
def bundle(frontend, media, schema, out):
    frontend,media,out=[Path(x).resolve() for x in (frontend,media,out)]
    require(not any(out.is_relative_to(p) or p.is_relative_to(out) for p in (frontend,media)),"output must be separate")
    doc=json.loads(regular(media,"manifest.json").read_bytes())
    Draft202012Validator(schema).validate(doc)
    require(doc["mode"]=="fixture","fixture only; no production edition accepted")
    approved={"manifest.json"}; payload={}
    for vol in doc["volumes"]:
        paths={}
        for page in vol["pages"]:
            for v in page["variants"]:
                rel=v["path"];match=SAFE_PATH.fullmatch(rel)
                require(match and v["format"]=="webp","non-hashed media path or wrong codec")
                p=regular(media,rel);raw=p.read_bytes()
                require(len(raw)==v["bytes"] and sha(raw)==v["sha256"] and match.group(1)==v["sha256"][:16],"image hash/length/path mismatch")
                require(len(raw)<=MAX_ASSET,"asset exceeds static host cap")
                with Image.open(p) as im:
                    require(im.format=="WEBP" and im.size==(v["width"],v["height"]) and getattr(im,"n_frames",1)==1,"invalid image")
                    im.verify()
                paths[rel]=len(raw);approved.add(rel);payload[rel]=raw
        total=sum(paths.values())
        require(total==vol["assetBytesTotal"] and total<=MAX_BYTES,"volume budget mismatch")
    require(inventory(media)==approved,"media tree contains unexpected files")
    for rel in APP_FILES:
        raw=regular(frontend,rel).read_bytes()
        require(len(raw)<1_000_000 and not SECRET.search(raw),"unsafe app file")
        require(b"\x00" not in raw,"binary app file")
        raw.decode("utf-8")
        payload[rel]=raw
    # Both names during transition; same bytes, not a duplicated image.
    manifest=canonical(doc)
    add_fonts(payload,lambda name:regular(frontend,name).read_bytes())
    payload["manifest.json"]=manifest
    payload["manifest.fixture.json"]=manifest
    payload["_headers"]=HEADERS
    payload["404.html"]=b"<!doctype html><html lang=pt-BR><meta charset=utf-8><title>Nao encontrado</title><h1>Arquivo nao encontrado</h1><a href=\"./\">Voltar ao leitor</a></html>"
    files={p:{"sha256":sha(b),"bytes":len(b)} for p,b in sorted(payload.items())}
    rid=sha(canonical(files))[:24]
    info={"schemaVersion":1,"mode":"fixture","releaseId":rid,"files":files,"manualReviewRequired":True}
    payload["release.json"]=canonical(info)
    require(len(payload)<=MAX_FILES and all(len(b)<=MAX_ASSET for b in payload.values()),"static host file cap")
    out.mkdir(parents=True,exist_ok=True);dst=out/rid
    def verify(root):
        require(inventory(root)==set(payload),"output contains unexpected files")
        require(all(regular(root,p).read_bytes()==b for p,b in payload.items()),"output mismatch")
    if dst.exists():verify(dst);return dst
    stage=Path(tempfile.mkdtemp(prefix=".fixture-stage-",dir=out))
    try:
        for rel,raw in payload.items():
            p=stage/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
        verify(stage);stage.rename(dst)
    finally:
        if stage.exists():shutil.rmtree(stage)
    return dst
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--frontend",required=True,type=Path);p.add_argument("--media",required=True,type=Path);p.add_argument("--output",required=True,type=Path)
    p.add_argument("--schema",type=Path,default=Path(__file__).resolve().parents[1]/"assets/schema/manifest.schema.json")
    a=p.parse_args()
    try:print(bundle(a.frontend,a.media,json.loads(a.schema.read_bytes()),a.output))
    except (ValueError,OSError) as e:p.exit(1,str(e)+"\n")
if __name__=="__main__":main()

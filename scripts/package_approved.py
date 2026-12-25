#!/usr/bin/env python3
"""Prepare approved editions locally. No network, deployment, or payment."""
from __future__ import annotations
import argparse, hashlib, io, json, os, re, shutil, stat, tempfile, zipfile
from pathlib import Path, PurePosixPath
from approved_fonts import add_fonts
from PIL import Image
from jsonschema import Draft202012Validator
from package_fixture import APP_FILES, HEADERS, MAX_ASSET, MAX_BYTES, MAX_FILES, SAFE_PATH, SECRET, canonical, inventory, regular, require, sha

PRIVATE_METADATA={"README.txt","private-provenance.json","cover-update.json","report.json"}
ID=re.compile(r"^[a-z0-9][a-z0-9-]{0,79}$")
HEX=re.compile(r"^[a-f0-9]{64}$")
MAX_BUNDLE_BYTES=60_000_000+2_000_000
APPROVED_PATH=re.compile(r"media/[a-z0-9_-]+/[a-z0-9_-]+-([a-f0-9]{16}|[a-f0-9]{20})[.]webp")
ACK="prepare-approved-local-only"

class Bundle:
    def __init__(self,path):
        self.path=Path(path).absolute();require(not self.path.is_symlink(),"bundle symlink forbidden")
        self.z=None
        if self.path.is_dir():
            self.path=self.path.resolve();self.names=inventory(self.path);self.bundle_hash=None
            sizes=[regular(self.path,n).stat().st_size for n in self.names]
        else:
            require(self.path.is_file() and self.path.stat().st_size<=MAX_BUNDLE_BYTES,"invalid/oversized zip")
            self.bundle_hash=sha(self.path.read_bytes());self.z=zipfile.ZipFile(self.path)
            infos=self.z.infolist();names=[]
            for x in infos:
                n=x.filename
                require(n and not n.startswith("/") and "\\" not in n and all(t not in ("",".","..") for t in n.split("/")) and not x.is_dir(),"unsafe zip path")
                require(not stat.S_ISLNK(x.external_attr>>16) and not (x.flag_bits&1),"symlink/encrypted zip entry")
                names.append(n)
            require(len(names)==len(set(names)),"duplicate zip path")
            self.names=set(names);sizes=[x.file_size for x in infos]
        require(len(self.names)<=MAX_FILES and sum(sizes)<=MAX_BUNDLE_BYTES and all(n<=MAX_ASSET for n in sizes),"bundle exceeds size limits")
    def read(self,n):
        require(n in self.names,"missing bundle file")
        return self.z.read(n) if self.z else regular(self.path,n).read_bytes()
    def close(self):
        if self.z:self.z.close()

def check_order(v):
    pages=v["pages"]; require([p["ordinal"] for p in pages]==list(range(1,len(pages)+1)),"page order not contiguous")
    require(len({p["id"] for p in pages})==len(pages),"duplicate page id")
    ch=v["chapters"];require(len({c["id"] for c in ch})==len(ch),"duplicate chapter id")
    ids={c["id"] for c in ch}; require(all(p.get("chapterId") in ids for p in pages if p["kind"] in ("story","spread")),"unknown chapter")
    require(all(p["layout"]=="singleton" for p in pages if p["kind"]!="story"),"nonstory not singleton")
    require(pages[0]["kind"]=="cover" and pages[-1]["kind"]=="backcover","cover order")
    groups=[]
    for p in pages:
        if p.get("chapterId") and (not groups or groups[-1]!=p["chapterId"]):groups.append(p["chapterId"])
    require(groups==[c["id"] for c in ch],"chapter order mismatch")
    for c in ch:
        members=[p for p in pages if p.get("chapterId")==c["id"]]
        require(members and members[0]["id"]==c["firstPageId"] and members[-1]["id"]==c["lastPageId"],"chapter page range mismatch")
        require([p["displayNumber"] for p in members]==list(range(1,len(members)+1)),"chapter display numbering mismatch")

def prepare(frontend,bundles,approval,schema,out,ack):
    require(ack==ACK,"explicit local preparation acknowledgement required")
    frontend=Path(frontend).resolve();out=Path(out).absolute()
    require(not out.is_symlink(),"output symlink forbidden");out=out.resolve()
    require(not any((p/".git").exists() for p in (out,*out.parents)),"output must be outside Git checkout")
    require(not out.is_relative_to(frontend.parent) and not frontend.is_relative_to(out),"output must be isolated")
    require(set(approval) in ({"editionId","volumes"},{"editionId","progressId","volumes"}) and ID.fullmatch(approval["editionId"]),"invalid approval record")
    logical_progress=approval.get("progressId",approval["editionId"])
    require(isinstance(logical_progress,str) and ID.fullmatch(logical_progress),"invalid stable progress identity")
    schema_progress="progressId" in schema.get("properties",{})
    require(schema_progress or logical_progress==approval["editionId"],"schema does not support separate progressId")
    approvals=approval["volumes"];require(len(approvals)==len(bundles) and approvals,"approval/bundle count mismatch")
    require([a["ordinal"] for a in approvals]==list(range(1,len(approvals)+1)),"approval volume order")
    require(len({a["volumeId"] for a in approvals})==len(approvals),"duplicate approval volume")
    payload={};volumes=[]
    for path,a in zip(bundles,approvals):
        require(set(a)=={"volumeId","ordinal","sourceEditionId","manifestSha256","bundleSha256"} and HEX.fullmatch(a["manifestSha256"]),"invalid volume approval")
        require(a["bundleSha256"] is None or HEX.fullmatch(a["bundleSha256"]),"invalid bundle approval hash")
        b=Bundle(path)
        try:
            require(not out.is_relative_to(b.path) and not b.path.is_relative_to(out),"output overlaps bundle")
            require(b.bundle_hash==a["bundleSha256"],"bundle hash differs from approval")
            raw=b.read("manifest.json");require(sha(raw)==a["manifestSha256"],"manifest not approved")
            d=json.loads(raw);Draft202012Validator(schema).validate(d)
            require(d["mode"]=="published" and d["editionId"]==a["sourceEditionId"] and len(d["volumes"])==1,"source edition mismatch")
            v=d["volumes"][0];require(v["id"]==a["volumeId"] and v["ordinal"]==a["ordinal"],"volume identity mismatch");check_order(v)
            media={}
            for page in v["pages"]:
                for variant in page["variants"]:
                    rel=variant["path"];m=APPROVED_PATH.fullmatch(rel)
                    require(m and rel.startswith("media/"+v["id"]+"/") and variant["format"]=="webp","bad media path")
                    blob=b.read(rel);h=sha(blob)
                    require(h==variant["sha256"] and h[:len(m.group(1))]==m.group(1) and len(blob)==variant["bytes"],"asset hash/bytes mismatch")
                    with Image.open(io.BytesIO(blob)) as im:
                        require(im.format=="WEBP" and im.size==(variant["width"],variant["height"]) and getattr(im,"n_frames",1)==1,"bad media dimensions")
                        im.verify()
                    require(rel not in payload or payload[rel]==blob,"colliding media paths")
                    payload[rel]=blob;media[rel]=len(blob)
                if "footer" in page:
                    o=page["footer"];a=page["variants"][0]
                    require(page["kind"]=="story" and len(page["variants"])==1 and o["sourceSha256"]==a["sha256"] and o["canvasWidth"]==a["width"] and o["canvasHeight"]==a["height"],"footer source mismatch")
                    require(o["x"]+o["width"]<=o["canvasWidth"] and o["y"]+o["height"]<=o["canvasHeight"],"footer bounds")
                    rel=o["path"];require(rel in ["media/"+v["id"]+"/footer-"+o["sha256"][:n]+".webp" for n in (16,20)],"bad footer path")
                    blob=b.read(rel);require(sha(blob)==o["sha256"] and len(blob)==o["bytes"],"footer hash/bytes mismatch")
                    with Image.open(io.BytesIO(blob)) as im:
                        require(im.format=="WEBP" and im.size==(o["width"],o["height"]) and getattr(im,"n_frames",1)==1 and b"VP8L" in blob,"bad footer dimensions or lossless encoding")
                        im.verify()
                    require(rel not in payload or payload[rel]==blob,"colliding footer paths")
                    payload[rel]=blob;media[rel]=len(blob)
            require(sum(media.values())==v["assetBytesTotal"] and sum(media.values())<=v["assetBudgetBytes"],"volume budget mismatch")
            require(not b.names-{"manifest.json"}-set(media)-PRIVATE_METADATA,"unexpected bundle file")
            volumes.append(v)
        finally:b.close()
    d={"schemaVersion":1,"editionId":approval["editionId"],"mode":"published","readingDirection":"rtl","volumes":volumes}
    if schema_progress:d["progressId"]=logical_progress
    Draft202012Validator(schema).validate(d)
    manifest_bytes=canonical(d)
    require(not SECRET.search(manifest_bytes) and not re.search(rb"(?i)(?:/home/|/workspace/|[a-z]:\\\\users\\\\|file://)", manifest_bytes),"manifest contains possible private path or secret")
    payload["manifest.json"]=manifest_bytes
    for filename in APP_FILES:
        blob=regular(frontend,filename).read_bytes()
        require(len(blob)<1_000_000 and b"\x00" not in blob and not SECRET.search(blob),"unsafe app source")
        blob.decode("utf-8")
        # Legacy PR11 uses fixed fixture filename. Production build replaces only this exact fetch.
        if filename=="app.mjs":
            needle=b"fetch('manifest.fixture.json',{cache:'no-store'})"
            target=b"fetch('manifest.json',{cache:'no-store'})"
            route_needle=b"manifestRequest(location.search)"
            route_target=b"manifestRequest(\'?edition=published\')"
            if blob.count(needle)==1:blob=blob.replace(needle,target)
            elif blob.count(route_needle)==1:blob=blob.replace(route_needle,route_target)
            else:require(blob.count(target)==1 or blob.count(route_target)==1,"unsupported frontend manifest entry; review integration")
        payload[filename]=blob
    add_fonts(payload,lambda name:regular(frontend,name).read_bytes())
    payload["_headers"]=HEADERS
    payload["404.html"]=b'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Arquivo ausente</title><h1>Arquivo ausente</h1><a href="./">Voltar</a></html>'
    files={p:{"sha256":sha(b),"bytes":len(b)} for p,b in sorted(payload.items())}
    rid=sha(canonical(files))[:24]
    payload["release.json"]=canonical({"schemaVersion":1,"mode":"published","releaseId":rid,"manualDeploymentApprovalRequired":True,"files":files})
    require(len(payload)<=MAX_FILES and all(len(b)<=MAX_ASSET for b in payload.values()),"static host limit")
    out.mkdir(mode=0o700,parents=True,exist_ok=True);require(out.stat().st_mode&0o077==0,"output directory must be private (0700)")
    dest=out/rid
    def verify(root):
        require(inventory(root)==set(payload),"output has unexpected files")
        require(all(regular(root,p).read_bytes()==b for p,b in payload.items()),"output mismatch")
    if dest.exists():verify(dest);return dest
    stage=Path(tempfile.mkdtemp(prefix=".approved-stage-",dir=out))
    try:
        for p,blob in payload.items():
            target=stage/p;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(blob)
        verify(stage);stage.rename(dest)
    finally:
        if stage.exists():shutil.rmtree(stage)
    return dest
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--frontend",required=True,type=Path);p.add_argument("--bundle",required=True,type=Path,action="append");p.add_argument("--approval",required=True,type=Path);p.add_argument("--output",required=True,type=Path)
    p.add_argument("--schema",type=Path,default=Path(__file__).resolve().parents[1]/"assets/schema/manifest.schema.json");p.add_argument("--acknowledge",required=True)
    a=p.parse_args()
    try: print(prepare(a.frontend,a.bundle,json.loads(a.approval.read_bytes()),json.loads(a.schema.read_bytes()),a.output,a.acknowledge))
    except (ValueError,OSError,zipfile.BadZipFile) as e:p.exit(1,str(e)+"\n")
if __name__=="__main__":main()

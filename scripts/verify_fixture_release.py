#!/usr/bin/env python3
"""Independent schema and physical-byte check for a synthetic release directory (no deploy)."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image
from jsonschema import Draft202012Validator

def verify(root, schema):
    root = root.resolve()
    manifest_path = root / "manifest.json"
    doc = json.loads(manifest_path.read_bytes())
    Draft202012Validator(schema).validate(doc)
    if doc["mode"] != "fixture":
        raise ValueError("Prototype integration accepts fixture only")
    actual = {"manifest.json"}
    for vol in doc["volumes"]:
        total = 0
        seen = set()
        for page in vol["pages"]:
            for v in page["variants"]:
                rel = v["path"]
                p = root / rel
                if not p.resolve().is_relative_to(root) or p.is_symlink():
                    raise ValueError("Invalid fixture path")
                b = p.read_bytes()
                if len(b) != v["bytes"] or hashlib.sha256(b).hexdigest() != v["sha256"]:
                    raise ValueError("Asset mismatch: " + rel)
                with Image.open(p) as im:
                    if im.size != (v["width"], v["height"]):
                        raise ValueError("Image dimensions do not match: " + rel)
                if rel not in seen:
                    total += len(b)
                seen.add(rel)
                actual.add(rel)
        if total != vol["assetBytesTotal"] or total > 50_000_000:
            raise ValueError("Asset budget mismatch")
    if actual != {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}:
        raise ValueError("Unexpected release file")
    print("Fixture schema, dimensions, hashes, physical byte budget and inventory verified")

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("release", type=Path)
    p.add_argument("--schema", type=Path, default=Path(__file__).resolve().parents[1] / "assets/schema/manifest.schema.json")
    args = p.parse_args()
    verify(args.release, json.loads(args.schema.read_bytes()))

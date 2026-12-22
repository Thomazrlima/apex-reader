#!/usr/bin/env python3
"""Inspect tracked paths and text for obvious privacy violations. Manual review remains mandatory."""
from pathlib import Path
import subprocess
import sys

def check(root):
    paths = subprocess.check_output(["git", "-C", str(root), "ls-files", "-z"]).decode().split("\0")
    forbidden_suffixes = {".png",".jpg",".jpeg",".webp",".avif",".gif",".tiff",".psd",".pdf",".zip",".7z",".rar",".blend",".mp4",".mov",".pem",".key",".p12",".pfx",".crt"}
    forbidden_parts = {"private","masters","media","release","dist","build","outputs","releases","cache","node_modules",".venv"}
    errors = []
    for item in filter(None, paths):
        p = Path(item)
        if p.suffix.lower() in forbidden_suffixes or any(part in forbidden_parts for part in p.parts) or (p.name.startswith(".env") and p.name != ".env.example"):
            errors.append(f"Forbidden tracked path: {item}")
        if p.suffix.lower()==".svg" and not ("fixtures" in p.parts):
            errors.append(f"SVG outside synthetic fixture directory: {item}")
        if p.name.lower() in {"credentials.json", "secrets.json", "config.private.json"} or p.name.lower().startswith(("credentials-", "secret-")):
            errors.append(f"Sensitive tracked path: {item}")
        if item.startswith(".github/workflows/"):
            errors.append(f"No active workflows in prototype: {item}")
        full = root / p
        if full.is_symlink():
            errors.append(f"Tracked symlink: {item}")
    return errors

if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    failures = check(root)
    if failures:
        print("\n".join(failures), file=sys.stderr)
        sys.exit(1)
    print("Tracked paths passed privacy preflight; manual content review still required.")

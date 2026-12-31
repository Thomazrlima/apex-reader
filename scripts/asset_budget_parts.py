"""APEX Volumes 8–10: opt-in contiguous chapter-part budgets without touching media.

Call apply_asset_budget_parts(base, loc) after all localized page entries have
been inserted and before serializing/hashing manifest/catalog. All previous
volumes and all page/variant data remain untouched. Five fully paired locales
are required; budget is the largest base+overlay footprint of any one locale.
"""
from copy import deepcopy
from pathlib import Path
import argparse
import hashlib
import json

LOCALES = ("en", "fr", "es", "pt-PT", "ja-JP")
CAP = 60_000_000


def _bytes(asset):
    count = asset.get("bytes")
    if type(count) != int or count < 1:
        raise ValueError(f"Invalid size on {asset.get('path')}")
    return count


def _remember(target, asset):
    path = asset.get("path")
    if not isinstance(path, str) or not path:
        raise ValueError("Missing asset path")
    key = (_bytes(asset), asset.get("sha256"))
    if path in target and target[path] != key:
        raise ValueError(f"Inconsistent repeated asset: {path}")
    target[path] = key


def _base_assets(pages):
    paths = {}
    for page in pages:
        variants = page["variants"]
        if not variants:
            raise ValueError(f"No variants on {page['id']}")
        for asset in variants:
            _remember(paths, asset)
        if "footer" in page:
            _remember(paths, page["footer"])
    return paths


def _size(assets):
    return sum(n for n, _ in assets.values())


def _scopes(volume):
    """Mirror reader-model.chapterScopes; attach editorials to adjacent chapter."""
    ordered = sorted(volume["pages"], key=lambda p: p["ordinal"])
    if len({p["id"] for p in ordered}) != len(ordered):
        raise ValueError("Duplicate page IDs")
    if len({p["ordinal"] for p in ordered}) != len(ordered):
        raise ValueError("Duplicate page ordinals")
    positions = {p["id"]: i for i, p in enumerate(ordered)}
    chapters = sorted(volume["chapters"], key=lambda c: positions[c["firstPageId"]])
    if not chapters:
        return [ordered]
    scopes = {c["id"]: [] for c in chapters}
    if len(scopes) != len(chapters):
        raise ValueError("Duplicate chapter IDs")
    current = chapters[0]["id"]
    for leaf in ordered:
        chapter_id = leaf.get("chapterId")
        if chapter_id is not None:
            if chapter_id not in scopes:
                raise ValueError(f"Unknown chapter on {leaf['id']}")
            current = chapter_id
        scopes[current].append(leaf)
    if [p["id"] for pages in scopes.values() for p in pages] != [p["id"] for p in ordered]:
        raise ValueError("Chapters interleave; cannot create contiguous parts")
    return list(scopes.values())


def plan_asset_budget_parts(volume, locale_volumes):
    if volume["id"] not in ("volume-08", "volume-09", "volume-10") or volume["assetBudgetBytes"] != CAP:
        raise ValueError("Contiguous-part budget only authorized for Volumes 8–10 at 60 MB")
    if set(locale_volumes) != set(LOCALES):
        raise ValueError("All five localized volumes are required")
    pages = volume["pages"]
    if not pages:
        raise ValueError("Cannot build an empty volume")
    if _size(_base_assets(pages)) != volume["assetBytesTotal"]:
        raise ValueError("Volume base byte count differs from pinned asset sizes")
    locale_maps = {}
    for lang in LOCALES:
        loc = locale_volumes[lang]
        if loc["id"] != volume["id"] or [p["id"] for p in loc["pages"]] != [p["id"] for p in pages]:
            raise ValueError(f"{lang}: localized page IDs/order differ from base")
        local = {}
        overlays = {}
        for p, q in zip(pages, loc["pages"]):
            if q.get("status") != "approved" or sorted(set(q.get("sourceHashes", ()))) != sorted({a["sha256"] for a in p["variants"]}):
                raise ValueError(f"{lang} {p['id']}: unapproved or stale source")
            if q.get("disposition") == "unchanged":
                if "overlay" in q:
                    raise ValueError(f"{lang} {p['id']}: unexpected overlay")
                continue
            if q.get("disposition") != "overlay":
                raise ValueError(f"{lang} {p['id']}: invalid disposition")
            overlay = q["overlay"]
            if not overlay.get("path", "").startswith(f"localization/{lang}/"):
                raise ValueError(f"{lang} {p['id']}: overlay path mismatch")
            _remember(overlays, overlay)
            local[p["id"]] = overlay
        locale_maps[lang] = local

    def stats(group):
        base = _size(_base_assets(group))
        totals = {"pt-BR": base}
        for lang, lookup in locale_maps.items():
            overlays = {}
            for p in group:
                if p["id"] in lookup:
                    _remember(overlays, lookup[p["id"]])
            totals[lang] = base + _size(overlays)
        return base, totals

    parts, report = [], []
    def finish(group):
        if not group:
            return
        base, totals = stats(group)
        if max(totals.values()) > CAP:
            raise ValueError(f"Page(s) exceed {CAP} bytes in {max(totals, key=totals.get)}: {group[0]['id']}..{group[-1]['id']}")
        part = {"pageIds": [p["id"] for p in group], "assetBytesTotal": base}
        parts.append(part)
        report.append({"firstPageId": group[0]["id"], "lastPageId": group[-1]["id"],
                       "pageCount": len(group), "baseBytes": base,
                       "localeBytes": totals, "maxBytes": max(totals.values())})

    for scope in _scopes(volume):
        group = []
        for page in scope:
            if group and max(stats(group + [page])[1].values()) > CAP:
                finish(group)
                group = []
            group.append(page)
        finish(group)
    if [page_id for p in parts for page_id in p["pageIds"]] != [p["id"] for p in sorted(pages, key=lambda p: p["ordinal"])]:
        raise ValueError("Partition failed to cover every page in physical order")
    return parts, report


def apply_asset_budget_parts(base, locales, volume_id="volume-08"):
    """Mutate ONLY base.volumes[volume_id].assetBudgetParts (idempotent)."""
    v = next(v for v in base["volumes"] if v["id"] == volume_id)
    if set(locales) != set(LOCALES):
        raise ValueError("Missing or extra localization editions")
    vl = {lang: next(w for w in release["volumes"] if w["id"] == volume_id)
          for lang, release in locales.items()}
    parts, report = plan_asset_budget_parts(v, vl)
    v["assetBudgetParts"] = parts
    return report


def _write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode()
    path.write_bytes(payload)
    return hashlib.sha256(payload).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Directory containing manifest.json and localization/")
    parser.add_argument("output", type=Path, help="Separate metadata output directory (must not equal source)")
    parser.add_argument("--volume", default="volume-08", choices=("volume-08", "volume-09", "volume-10"), help="Approved volume to partition (default: volume-08)")
    args = parser.parse_args()
    if args.source.resolve() == args.output.resolve():
        parser.error("Use a separate output directory")
    src, out = args.source, args.output
    base = json.loads((src/"manifest.json").read_bytes())
    catalog = json.loads((src/"localization/catalog.json").read_bytes())
    locales = {lang: json.loads((src/f"localization/{lang}/manifest.json").read_bytes()) for lang in LOCALES}
    before = deepcopy(base)
    report = apply_asset_budget_parts(base, locales, args.volume)
    # Safety check: only the selected volume field changed; never alter images or existing volumes.
    after = deepcopy(base)
    for data in (before, after):
        v = next(v for v in data["volumes"] if v["id"] == args.volume)
        v.pop("assetBudgetParts", None)
    if before != after:
        raise RuntimeError("Unexpected metadata mutation")
    base_hash = _write_json(out/"manifest.json", base)
    catalog["baseManifestSha256"] = base_hash
    for lang, release in locales.items():
        release["baseManifestSha256"] = base_hash
        catalog["editions"][lang]["sha256"] = _write_json(out/f"localization/{lang}/manifest.json", release)
    _write_json(out/"localization/catalog.json", catalog)
    _write_json(out/"budget-parts-report.json", {
        "capBytesPerPart": CAP,
        "parts": report,
        "maxBytes": max(r["maxBytes"] for r in report),
        "baseManifestSha256": base_hash,
    })
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()

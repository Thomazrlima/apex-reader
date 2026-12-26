# Offline asset preparation — prototype

This CLI prepares candidate Reader assets from an explicitly approved set of local WebP story masters and legacy PNG or editorial assets. No network, credentials, uploads, deployment, image generation or changes to masters. Only synthetic fixture code belongs in the public prototype. Do not commit private configurations, masters, caches, releases or metrics for private content.

## Run a synthetic smoke test

Python 3.10+ and Pillow with WebP and LittleCMS support (already available in the development environment; no dependency installation attempted). From this directory:

```sh
python -m unittest -v test_assets.py
python create_fixture.py /tmp/apex-assets-fixture
python apex_assets.py \
  --config /tmp/apex-assets-fixture/config.json \
  --source-root /tmp/apex-assets-fixture/masters \
  --output-root /tmp/apex-assets-fixture/releases \
  --cache /tmp/apex-assets-fixture/cache \
  --report /tmp/apex-assets-fixture/report.json
```

The fixture generator creates only synthetic text and shapes. Its generated configuration is the sample input format. The output is an immutable release folder named by the manifest's SHA-256 prefix. The manifest conforms to the proposal schema v1 under `assets/schema/manifest.schema.json`; each page's sole variant is a content-addressed relative WebP path. The report is separate from the deployable candidate and requires explicit human visual review.

## Source contract

The JSON config contains `editionId`, `mode`, `volume` (id, title, ordinal), an ordered `chapters` array (id, title), and `pages` in physical reading order. Every page must include id, ordinal, kind, layout, displayNumber, alt, source (safe relative WebP or PNG path), sourceSha256 (exact approved file), and approved=true; story/spread require chapterId. The approval flag is supplied from an external human-reviewed release list; this tool does not approve artwork or authenticate that approval. Set `mode: fixture` for synthetic examples. The schema's `published` value means a publication-format *local candidate*, not an instruction or authority to deploy.

Require one leading cover and one trailing backcover, contiguous physical and chapter page numbering, chapters contiguous and in declared order, no duplicate IDs, relative source paths, hashes or decoded pages. Editorial and spread are singletons. Frontmatter may occur before the first story or after the final story (the latter includes editorial end pages). No synthetic blanks are inserted. Source and output/cache trees must be separate. Images are verified by the matching WebP or PNG decoder, actual format, bytes, SHA-256, dimensions and single frame. Symlinks/path traversal are rejected.

## Optimization and budget

- Start with WebP q90 at native resolution for story/spread; protect cover/editorial at q93.
- When over the byte limit, greedily select the next quality variant by added squared pixel error per byte saved, protecting editorial art. Native q88 then q85 for stories; editorial q90 then q88.
- Only if the caller explicitly supplies `--allow-resize` may the next stages use width 850/800 px, never enlarge or change aspect ratio.
- Hard cap decimal 50,000,000 bytes per volume, including exact image bytes plus serialized manifest. `--limit-bytes` may make the local budget stricter but never higher. No thumbnails or duplicates are generated. Budget failure creates no deliverable release. ZIP or other distribution wrappers must be separately checked if they count against the deployment cap.
- Unprofiled WebP and PNG images are treated as sRGB; embedded ICC profiles are converted to sRGB via LittleCMS or rejected if incompatible/invalid. Nonstandard unprofiled gamma is rejected. Transparency is flattened explicitly onto white and flagged in the report. The PNG remains intact. Visually review any color-space conversion and alpha flattening.
- Cache key includes precise original SHA, dimensions, quality, pipeline/Pillow/WebP versions. Cached outputs are validated against their metadata and decoder; corrupted entries are rebuilt. Hash-addressed media and final manifest are validated before an atomic directory rename; a repeated identical build reuses verified release. No timestamps in manifest. Reproducible with the same environment/encoder versions; not guaranteed across codec versions.

The report includes physical bytes/margin, dimensions, hashes/paths, selected codec and quality, resize/color/alpha flags, RGB PSNR per page and aggregate. PSNR is diagnostic, not visual acceptance; **visualReviewRequired is always true**. QA must compare actual lettering, hachuras and colors with original masters and verify order/placement before publication. No automatic authority to publish. Browser performance and CDN delivery must be tested separately.

## Limitations

One volume per invocation. No CDN or frontend, no PDF extraction, no image-generation/editing, no automatic publishing, no original-resolution zoom variant in this 50 MB budget. A future trusted source adapter can prepare multiple volumes and merge manifests under a separate verified process. Private provenance and source hashes do not enter the public schema manifest. All private asset preparation stays outside this code directory.

## Approved cover replacement (offline)

`replace_cover.py` is an optional private-package maintenance command. It verifies a single-volume ZIP's paths, CRC, declared image bytes, hashes, decoders, dimensions and cover ordering; requires explicit approval and exact PNG SHA-256; creates a deterministic, new ZIP. It re-encodes only the cover at q93 (then q92/90/88 only if necessary for the hard cap), preserves the native canvas, updates the cover's hash-addressed path and manifest, and proves all non-cover images and page metadata remain byte-identical. It writes a separate provenance/QA record and always sets `visualReviewRequired`. No overwrite of masters or old archive; no automatic deployment. If the archive has private provenance, never upload that metadata or private source files to a public host.

```sh
python -m unittest -v test_assets.py test_replace_cover.py
python replace_cover.py --input previous-private.zip --master approved-cover.png \
  --expected-sha256 APPROVED_SHA256 --approved --output new-private.zip
```

Use the synthetic fixture in tests only. The private provenance and generated reports are not public source.

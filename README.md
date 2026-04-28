# page-diff-tool

Capture a live webpage, compare it against a local clone, and generate a side-by-side scrolling MP4 for sharing.

## Features

- Capture a fully loaded webpage with Playwright
- Compare source vs clone with `pixelmatch`
- Save `source.png`, `clone.png`, and `diff.png`
- Generate a social-friendly `1080x1350` side-by-side scrolling MP4

## Requirements

- Node.js 18+
- `ffmpeg` available in `PATH`

## Install

```bash
npm install
```

## Usage

### 1. Capture the original webpage

```bash
npm run capture -- \
  --url https://wonder.design/ \
  --output output/source.png \
  --wait-ms 5000
```

### 2. Compare source vs clone

```bash
npm run compare -- \
  --source https://wonder.design/ \
  --clone file:///ABSOLUTE/PATH/TO/index.html \
  --output-dir output \
  --source-wait-ms 5000 \
  --clone-wait-ms 1000
```

This writes:

- `output/source.png`
- `output/clone.png`
- `output/diff.png`

### 3. Generate the scroll comparison video

```bash
npm run video -- \
  --left output/source.png \
  --right output/clone.png \
  --output output/original-vs-clone.mp4 \
  --left-title "ORIGINAL WEBPAGE" \
  --left-subtitle "https://wonder.design/" \
  --right-title "CLONE" \
  --right-subtitle "local recreation"
```

## Notes

- `compare` waits for `networkidle` on both pages, then applies extra delay.
- For local HTML, prefer a `file:///...` URL or a local HTTP server.
- The video generator scrolls both screenshots top-to-bottom in sync.

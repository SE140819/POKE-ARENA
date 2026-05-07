---
name: pokemon-pixel-sprite
description: Use when the user asks to create a pixel-art sprite (static or animated) for a Pokemon, or to refresh/restyle an existing one. Wraps scripts/pixelize.py (PIL, deterministic, no AI).
---

# Pixelize a Pokemon's official artwork

## When this fires

- "tạo pixel cho <pokemon>"
- "make a retro sprite for <pokemon>"
- "regenerate the gen1 sprite for charizard"
- "thêm hiệu ứng động cho sprite pikachu"

## Prerequisites

- `scripts/triposr-env/` venv with Pillow installed (already done).
- Pokemon name exists in `data/pokemon.json`.

No HF token / no internet quota needed — this is fully local PIL.

## Available presets

| Style | Size | Colors | Use case |
|-------|------|--------|----------|
| `gen1` | 56×56 | 8 | Retro Game Boy look |
| `gen3` | 80×80 | 32 | GBA Ruby/Sapphire style |
| `gen5` | 96×96 | 64 | Default; modern pixel art |

## Available animation formats

| `--anim` value | Format | Best for |
|---------------|--------|----------|
| `none` | PNG only (static) | When you just need a still pixel |
| `webp` | Animated WebP (default, recommended) | Smooth 16fps with full alpha |
| `gif` | Animated GIF | Legacy compatibility |
| `both` | WebP + GIF + PNG | When you need everything |

## Execution

```powershell
& "scripts\triposr-env\Scripts\python.exe" scripts\pixelize.py [--style gen5] [--anim webp] <name1> <name2> ...
```

Or with arbitrary input (not a Pokemon in the data):

```powershell
& "scripts\triposr-env\Scripts\python.exe" scripts\pixelize.py --in path\to\art.png --out path\to\out.png
```

## After it finishes

- Files appear in `public/pixel-generated/<name>.{png,webp,gif}`.
- The detail page (`app/pokemon/[name]/page.tsx`) detects them via `findCustomSprite()` and prepends an extra cell with PIL badge in the Pixel Sprites section.
- `findCustomSprite()` prefers `.webp` > `.gif` > `.png`.

## When user reports motion looks choppy

The defaults are 16 frames × 60ms = ~16fps with bob ±3px and breath ±2.5%. Tunable inside `make_animated_webp()` in `scripts/pixelize.py`. Higher frame count + WebP format are the two biggest factors.

## Don't

- Don't add `next/image` for these outputs — `image-rendering: pixelated` and animated WebP both need a plain `<img>` tag.
- Don't commit `scripts/tmp/` — already gitignored.

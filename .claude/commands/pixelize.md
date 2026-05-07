---
description: Pixelize Pokemon official artwork into retro sprite (animated WebP by default)
argument-hint: <pokemon-name> [more names...] [--style gen1|gen3|gen5] [--anim webp|gif|both|none]
---

Pixelize: $ARGUMENTS

Use the `pokemon-pixel-sprite` skill. Pass arguments through verbatim to `scripts/pixelize.py`. After running, list the generated files in `public/pixel-generated/` with their sizes and confirm the detail page picks them up automatically (`/pokemon/<name>` → Pixel Sprites section gets a "PIL" badge cell).

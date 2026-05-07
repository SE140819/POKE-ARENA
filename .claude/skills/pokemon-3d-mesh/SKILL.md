---
name: pokemon-3d-mesh
description: Use when the user asks to generate a 3D mesh (.glb) for a Pokemon. Wraps scripts/gen3d.py which calls the microsoft/TRELLIS Hugging Face Space. Requires HF_TOKEN.
---

# Generate a 3D mesh for a Pokemon (TRELLIS)

## When this fires

User says things like:
- "tạo 3D cho <pokemon>"
- "generate 3D model for charizard"
- "wire <pokemon> into the 3D arena"

## Prerequisites — verify these first

1. `scripts/triposr-env/` exists — venv is set up.
2. The user has provided `HF_TOKEN` for this session, OR the env var is already set.
3. The Pokemon name exists in `data/pokemon.json` (lowercase, hyphenated).

If any prerequisite is missing, ask the user to supply it before running anything.

## Execution

```powershell
$env:HF_TOKEN = "<token>"
& "scripts\triposr-env\Scripts\python.exe" scripts\gen3d.py <name1> <name2> ...
$env:HF_TOKEN = $null
```

Run in background if generating more than 2 Pokemon — each takes ~60-90s and HF Space may queue. Notify the user when it completes.

## After it finishes

1. Check `public/models/<name>.glb` exists.
2. The arena page (`app/pokemon/[name]/arena/page.tsx`) auto-detects the file via `findModelUrl()` — no code change needed.
3. The arena gallery (`/arena`) auto-includes it.
4. Verify by curling `/pokemon/<name>/arena` (HTTP 200) and checking the body has `3D mesh` badge.

## Common failures

- **403 Permission / 401 Auth** — HF token invalid or revoked. Ask user for fresh token.
- **"running out of daily ZeroGPU quotas"** — free quota hit. Free tier is ~5 min compute/day; resets after 24h. Suggest user wait or upgrade to HF Pro.
- **httpx ReadTimeout on extract_glb** — already mitigated in `gen3d.py` with 600s timeout. If it recurs, the Space hung; retry once.
- **Pokemon name not in data** — confirm spelling against `data/pokemon.json` names (all lowercase).

## Don't

- Don't try to install TripoSR locally on Windows without GPU — it works but takes 10+ min/model on CPU. TRELLIS via HF is faster.
- Don't commit `scripts/tmp/` (downloaded source PNGs) — already in `.gitignore`.
- Don't expose `HF_TOKEN` in any committed file or in chat output you don't need to.

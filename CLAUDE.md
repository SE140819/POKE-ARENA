# POKE-ARENA — Project Guide for Claude

A Pokedex + battle/arena demo built with Next.js 15 App Router. Vietnamese UI. AI pipelines (Python + Hugging Face Spaces) generate 3D meshes and pixel sprites for Pokemon.

## Stack

- **Next.js 15** App Router, TypeScript, **CSS Modules** (no Tailwind, no UI library)
- **React 19** (server components by default; client components for canvas/R3F/forms)
- **three.js + @react-three/fiber + drei** for 3D arena
- **Python 3.10** venv at `scripts/triposr-env/` (gitignored) — Pillow, gradio_client, huggingface_hub
- Static data: 151 Gen 1 Pokemon in `data/pokemon.json` (sprites/types/abilities/stats/moves/description)

## Directory layout

```
app/                     Next.js App Router pages
  page.tsx               List + search + filter + pagination
  pokemon/[name]/
    page.tsx             Detail page (artwork, stats, moves, pixel sprites)
    arena/page.tsx       3D arena (R3F)
    cast/page.tsx        Cast Studio (canvas VFX battle)
  arena/page.tsx         3D model gallery (lists Pokemon with .glb)
components/              Reusable UI components, one folder per component
  PokemonCard/, SearchBar/, TypeFilter/, Pagination/, StatBar/,
  PixelSprites/, MovesList/, ArenaScene/, CastStudio/
lib/
  types.ts               Pokemon, Move, PokemonType, DamageClass interfaces
  pokemon.ts             Data accessors (filterPokemon, paginate, getPixelSprites, TYPE_LIST)
data/pokemon.json        Source of truth for all Pokemon data
scripts/
  build-data.ts          Fetch from PokeAPI -> data/pokemon.json (npm run build-data)
  pixelize.py            PIL pipeline: artwork -> pixel sprite (PNG/WebP/GIF, bob+breath anim)
  genpixel.py            HF Space template (nerijs/pixel-art-xl) for AI pixel art
  gen3d.py               microsoft/TRELLIS HF Space -> .glb mesh
  triposr-env/           Python venv (gitignored)
public/
  models/{name}.glb      3D meshes (TRELLIS-generated)
  pixel-generated/{name}.{png,webp,gif}    PIL-pixelized sprites
  pixel-ai/{name}.png    AI-generated pixel sprites (genpixel.py)
.claude/                 See .claude/README.md
```

## Conventions

### Components
- One component per folder: `components/Foo/Foo.tsx` + `Foo.module.css`. Named export, no `index.ts`.
- Default to **server components**. Add `'use client'` only when you need state/effects/canvas/three.js.
- Three.js components must be wrapped via `dynamic(..., { ssr: false })` — see [components/ArenaScene/ArenaSceneLazy.tsx](components/ArenaScene/ArenaSceneLazy.tsx).

### Styling
- CSS Modules with predictable static class names — never `styles[dynamicKey]` for tailwind-style lookups (CSS Modules hash names).
- 18 type colors as CSS variables in [app/globals.css](app/globals.css) (`--type-fire`, etc.) and global classes `.type-fire`, `.type-water`... — used directly as `className={\`type-${pokemon.types[0]}\`}` so dynamic interpolation works.
- For pixel art images use plain `<img>` with `image-rendering: pixelated` — `next/image` optimizes away pixel grid. Animated GIF/WebP also requires plain `<img>`.

### Data
- Pokemon JSON is **read at build time** by `lib/pokemon.ts` via `import data from '@/data/pokemon.json'`. All filters synchronous.
- Adding fields to `Pokemon`: update `lib/types.ts` + `scripts/build-data.ts` + re-run `npm run build-data`.
- App Router `searchParams`/`params` are `Promise<...>` in Next.js 15 — always `await` them.

### Server-side filesystem checks
- For "does this asset exist?" patterns use [findPublicAsset()](app/pokemon/[name]/page.tsx#L11-L13) + `existsSync`. Asset routes that depend on filesystem state should set `export const dynamic = 'force-dynamic'` (see [app/arena/page.tsx](app/arena/page.tsx)) or `generateStaticParams()` will rebuild stale.

### Image domains
- All remote images go through `next.config.mjs` `images.remotePatterns`. Currently allows `raw.githubusercontent.com/PokeAPI/sprites/**` and `assets.pokemon.com`.

### Python pipeline scripts
- All scripts read `data/pokemon.json` from project root (use `Path(__file__).resolve().parent.parent`).
- HF Space scripts require `HF_TOKEN` env var. Authenticate via `huggingface_hub.login(token=...)` — gradio_client v2.5+ does NOT accept `hf_token=` kwarg directly.
- File downloads from gradio_client need long httpx timeout: `Client(..., httpx_kwargs={'timeout': httpx.Timeout(600.0, connect=30.0)})`.

## Common scripts

```bash
npm run dev               # dev server :3000
npm run build             # production build (151 detail pages SSG)
npm run build-data        # re-fetch all Pokemon + moves from PokeAPI

# Python pipelines (from venv)
& "scripts\triposr-env\Scripts\python.exe" scripts\pixelize.py --anim webp pikachu charizard
& "scripts\triposr-env\Scripts\python.exe" scripts\gen3d.py pikachu      # needs HF_TOKEN
```

## Adding a new feature checklist

1. Define data shape in `lib/types.ts` if new fields needed.
2. If new data, extend `scripts/build-data.ts` and re-run.
3. Build component(s) in `components/Foo/`. Server by default.
4. Wire into the right page under `app/`.
5. If the page needs filesystem checks for generated assets, add a `findPublicAsset` helper or use a similar pattern.
6. Run `npm run build` once before pushing — catches Image config / TS issues.
7. Test the actual user flow in browser (do not assume canvas/3D render works just because build passes).

## Known gotchas

- **Don't run `npm run build` while `npm run dev` is running** — both touch `.next/`, will produce "Cannot find module './XXX.js'" runtime errors. Stop dev first.
- **Canvas `drawImage` of GIF only renders the first frame.** For animated sprites overlay them as DOM `<img>` and use canvas only for VFX/particles. See [CastStudio.tsx](components/CastStudio/CastStudio.tsx).
- **HF ZeroGPU quota** for unauthenticated users runs out fast (~3 generations). Authenticated free tier is ~5 min compute/day.
- **CRLF warnings on git add** (Windows) are normal — git auto-converts. Don't fight it.
- **Don't use `Math.random()` / `Date.now()` at the top of a server component.** Causes hydration mismatch. Make selectors deterministic (e.g. seed by id × prime: see `pickTarget` in `app/pokemon/[name]/cast/page.tsx`). Randomness is fine inside `useEffect` / animation loops on the client.
- **`<body suppressHydrationWarning>`** is intentional in `app/layout.tsx` — browser extensions like Bitdefender Wallet inject `bis_register` / `__processed_*` attributes onto `<body>` before React hydrates, otherwise causing a noisy false-positive hydration warning. Only suppresses the warning for `<body>`'s own attributes, not its children.

## Communication
- The user prefers Vietnamese in chat and in user-facing UI text. Code identifiers stay English. Pokemon proper nouns (charizard, fire) stay English.

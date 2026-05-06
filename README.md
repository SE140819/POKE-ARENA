# POKE-ARENA Pokedex

A Gen 1 Pokedex web app built with **Next.js App Router + TypeScript** and CSS Modules. Features list with pagination, detail pages, search by name/id, and filter by type.

## Setup

```bash
npm install
npm run build-data   # Fetch 151 Pokemon from PokeAPI -> data/pokemon.json (run once)
npm run dev          # http://localhost:3000
```

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Start dev server |
| `npm run build` | Production build (151 detail pages pre-rendered) |
| `npm run start` | Run production server |
| `npm run build-data` | Re-generate `data/pokemon.json` from PokeAPI |
| `npm run lint` | ESLint |

## URL params

- `?q=charizard` — search by name or id
- `?type=fire` — filter by Pokemon type
- `?page=2` — pagination
- All combinable: `/?q=char&type=fire&page=1`

## Tech

- Next.js 15 App Router (Server Components + Client Components for interactive bits)
- TypeScript
- CSS Modules
- Static JSON data (151 Gen 1 Pokemon, sprite URLs from PokeAPI)

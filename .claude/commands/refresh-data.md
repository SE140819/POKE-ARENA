---
description: Re-fetch all Pokemon data from PokeAPI and rebuild data/pokemon.json
---

Run `npm run build-data` and report:
- Number of Pokemon fetched
- Duration
- Any failures

If the user changed the schema (added/removed fields in `scripts/build-data.ts`), follow the steps in the `pokemon-data-refresh` skill — particularly remembering to run `npm run build` afterward to catch TypeScript drift.

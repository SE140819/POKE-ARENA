import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const LIMIT = 151;
const BATCH_SIZE = 10;
const BATCH_DELAY_MS = 100;
const API_BASE = 'https://pokeapi.co/api/v2';

interface ApiPokemonStat { base_stat: number; stat: { name: string } }
interface ApiPokemonType { type: { name: string } }
interface ApiPokemonAbility { ability: { name: string } }
interface ApiPokemonMove {
  move: { name: string; url: string };
  version_group_details: {
    level_learned_at: number;
    move_learn_method: { name: string };
    version_group: { name: string };
  }[];
}
interface ApiPokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: ApiPokemonType[];
  abilities: ApiPokemonAbility[];
  stats: ApiPokemonStat[];
  moves: ApiPokemonMove[];
  sprites: {
    front_default: string;
    front_shiny: string;
    other: { 'official-artwork': { front_default: string } };
  };
}
interface ApiSpecies {
  flavor_text_entries: { flavor_text: string; language: { name: string } }[];
}
interface ApiMoveDetail {
  name: string;
  type: { name: string };
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  damage_class: { name: string };
}

interface CleanMove {
  name: string;
  type: string;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  damageClass: string;
  learnMethod: string;
  level: number;
}

interface CleanPokemon {
  id: number;
  name: string;
  types: string[];
  height: number;
  weight: number;
  abilities: string[];
  stats: {
    hp: number; attack: number; defense: number;
    specialAttack: number; specialDefense: number; speed: number;
  };
  sprites: { default: string; shiny: string; official: string };
  description: string;
  moves: CleanMove[];
}

const STAT_KEY: Record<string, keyof CleanPokemon['stats']> = {
  hp: 'hp',
  attack: 'attack',
  defense: 'defense',
  'special-attack': 'specialAttack',
  'special-defense': 'specialDefense',
  speed: 'speed',
};

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed ${res.status} ${url}`);
  return res.json() as Promise<T>;
}

function pickEnglishFlavor(species: ApiSpecies): string {
  const entry = species.flavor_text_entries.find((e) => e.language.name === 'en');
  return (entry?.flavor_text ?? '').replace(/[\f\n\r]+/g, ' ').trim();
}

const MOVE_VERSION = 'yellow';
const moveCache = new Map<string, ApiMoveDetail>();

async function getMoveDetail(name: string, url: string): Promise<ApiMoveDetail> {
  let cached = moveCache.get(name);
  if (cached) return cached;
  cached = await fetchJson<ApiMoveDetail>(url);
  moveCache.set(name, cached);
  return cached;
}

async function buildMoves(pokemon: ApiPokemon): Promise<CleanMove[]> {
  const filtered: { entry: ApiPokemonMove; method: string; level: number }[] = [];
  for (const m of pokemon.moves) {
    const v = m.version_group_details.find((x) => x.version_group.name === MOVE_VERSION);
    if (!v) continue;
    filtered.push({ entry: m, method: v.move_learn_method.name, level: v.level_learned_at });
  }

  const details = await Promise.all(
    filtered.map((f) => getMoveDetail(f.entry.move.name, f.entry.move.url)),
  );

  return filtered.map((f, i) => {
    const d = details[i];
    return {
      name: d.name,
      type: d.type.name,
      power: d.power,
      accuracy: d.accuracy,
      pp: d.pp,
      priority: d.priority,
      damageClass: d.damage_class.name,
      learnMethod: f.method,
      level: f.level,
    };
  });
}

async function buildOne(id: number): Promise<CleanPokemon> {
  const [pokemon, species] = await Promise.all([
    fetchJson<ApiPokemon>(`${API_BASE}/pokemon/${id}`),
    fetchJson<ApiSpecies>(`${API_BASE}/pokemon-species/${id}`),
  ]);

  const stats = { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 };
  for (const s of pokemon.stats) {
    const key = STAT_KEY[s.stat.name];
    if (key) stats[key] = s.base_stat;
  }

  const moves = await buildMoves(pokemon);

  return {
    id: pokemon.id,
    name: pokemon.name,
    types: pokemon.types.map((t) => t.type.name),
    height: pokemon.height,
    weight: pokemon.weight,
    abilities: pokemon.abilities.map((a) => a.ability.name),
    stats,
    sprites: {
      default: pokemon.sprites.front_default,
      shiny: pokemon.sprites.front_shiny,
      official: pokemon.sprites.other['official-artwork'].front_default,
    },
    description: pickEnglishFlavor(species),
    moves,
  };
}

async function main() {
  console.log(`Fetching ${LIMIT} Pokemon from PokéAPI...`);
  const result: CleanPokemon[] = [];

  for (let i = 0; i < LIMIT; i += BATCH_SIZE) {
    const batch = Array.from(
      { length: Math.min(BATCH_SIZE, LIMIT - i) },
      (_, k) => i + k + 1,
    );
    const built = await Promise.all(batch.map(buildOne));
    result.push(...built);
    console.log(`  ${result.length}/${LIMIT}`);
    if (i + BATCH_SIZE < LIMIT) await new Promise((r) => setTimeout(r, BATCH_DELAY_MS));
  }

  result.sort((a, b) => a.id - b.id);

  const dataDir = join(process.cwd(), 'data');
  mkdirSync(dataDir, { recursive: true });
  const outPath = join(dataDir, 'pokemon.json');
  writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf-8');
  console.log(`\nWrote ${result.length} Pokemon to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

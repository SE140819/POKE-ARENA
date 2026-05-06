import rawData from '@/data/pokemon.json';
import type { Pokemon, PokemonType } from './types';

const pokemonList = rawData as Pokemon[];

export function getAllPokemon(): Pokemon[] {
  return pokemonList;
}

export function getPokemonByName(name: string): Pokemon | undefined {
  const target = name.toLowerCase();
  return pokemonList.find((p) => p.name === target);
}

export function getAllTypes(): PokemonType[] {
  const set = new Set<PokemonType>();
  for (const p of pokemonList) for (const t of p.types) set.add(t);
  return [...set].sort();
}

export interface FilterOptions {
  query?: string;
  type?: PokemonType;
}

export function filterPokemon({ query, type }: FilterOptions): Pokemon[] {
  const q = query?.trim().toLowerCase();
  return pokemonList.filter((p) => {
    if (q && !p.name.includes(q) && !String(p.id).includes(q)) return false;
    if (type && !p.types.includes(type)) return false;
    return true;
  });
}

export interface PaginationResult<T> {
  items: T[];
  total: number;
  pageCount: number;
  page: number;
  pageSize: number;
}

export function paginate<T>(items: T[], page: number, pageSize: number): PaginationResult<T> {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    pageCount,
    page: safePage,
    pageSize,
  };
}

export const TYPE_LIST: PokemonType[] = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
];

const SPRITE_BASE = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions';

export interface PixelSprite {
  label: string;
  generation: string;
  url: string;
  animated?: boolean;
}

export function getPixelSprites(id: number): PixelSprite[] {
  return [
    { label: 'Red / Blue', generation: 'Gen I', url: `${SPRITE_BASE}/generation-i/red-blue/${id}.png` },
    { label: 'Yellow', generation: 'Gen I', url: `${SPRITE_BASE}/generation-i/yellow/${id}.png` },
    { label: 'Crystal', generation: 'Gen II', url: `${SPRITE_BASE}/generation-ii/crystal/${id}.png` },
    { label: 'Emerald', generation: 'Gen III', url: `${SPRITE_BASE}/generation-iii/emerald/${id}.png` },
    { label: 'HeartGold / SoulSilver', generation: 'Gen IV', url: `${SPRITE_BASE}/generation-iv/heartgold-soulsilver/${id}.png` },
    { label: 'Black / White (animated)', generation: 'Gen V', url: `${SPRITE_BASE}/generation-v/black-white/animated/${id}.gif`, animated: true },
  ];
}

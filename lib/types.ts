export type PokemonType =
  | 'normal' | 'fire' | 'water' | 'electric' | 'grass' | 'ice'
  | 'fighting' | 'poison' | 'ground' | 'flying' | 'psychic' | 'bug'
  | 'rock' | 'ghost' | 'dragon' | 'dark' | 'steel' | 'fairy';

export interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
}

export interface PokemonSprites {
  default: string;
  shiny: string;
  official: string;
}

export type DamageClass = 'physical' | 'special' | 'status';

export interface Move {
  name: string;
  type: PokemonType;
  power: number | null;
  accuracy: number | null;
  pp: number | null;
  priority: number;
  damageClass: DamageClass;
  learnMethod: string;
  level: number;
}

export interface Pokemon {
  id: number;
  name: string;
  types: PokemonType[];
  height: number;
  weight: number;
  abilities: string[];
  stats: PokemonStats;
  sprites: PokemonSprites;
  description: string;
  moves: Move[];
}

export interface TrainerTeamMember {
  pokemon: string;
  level: number;
}

export interface Trainer {
  id: string;
  name: string;
  title: string;
  region: string;
  spriteSlug: string;
  description: string;
  team: TrainerTeamMember[];
}

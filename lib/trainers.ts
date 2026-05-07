import rawData from '@/data/trainers.json';
import type { Trainer } from './types';

const trainerList = rawData as Trainer[];

const SHOWDOWN_TRAINER_BASE = 'https://play.pokemonshowdown.com/sprites/trainers';

export function getAllTrainers(): Trainer[] {
  return trainerList;
}

export function getTrainerById(id: string): Trainer | undefined {
  const target = id.toLowerCase();
  return trainerList.find((t) => t.id === target);
}

export function getTrainerSpriteUrl(slug: string): string {
  return `${SHOWDOWN_TRAINER_BASE}/${slug}.png`;
}

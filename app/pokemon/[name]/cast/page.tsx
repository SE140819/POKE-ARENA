import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CastStudio } from '@/components/CastStudio/CastStudio';
import { getAllPokemon, getPokemonByName } from '@/lib/pokemon';
import type { Move } from '@/lib/types';
import styles from './page.module.css';

interface PageProps {
  params: Promise<{ name: string }>;
}

export function generateStaticParams() {
  return getAllPokemon().map((p) => ({ name: p.name }));
}

export async function generateMetadata({ params }: PageProps) {
  const { name } = await params;
  const pokemon = getPokemonByName(name);
  if (!pokemon) return { title: 'Cast — Pokedex' };
  return { title: `Cast: ${pokemon.name} — Pokedex` };
}

function pickTopMoves(moves: Move[], n = 6): Move[] {
  const damaging = moves.filter((m) => (m.power ?? 0) > 0);
  const pool = damaging.length >= 4 ? damaging : moves;
  const seen = new Set<string>();
  const unique: Move[] = [];
  for (const m of pool) {
    if (seen.has(m.name)) continue;
    seen.add(m.name);
    unique.push(m);
  }
  unique.sort((a, b) => (b.power ?? 0) - (a.power ?? 0));
  return unique.slice(0, n);
}

function pickTarget(casterId: number): ReturnType<typeof getAllPokemon>[number] {
  const all = getAllPokemon();
  const others = all.filter((p) => p.id !== casterId);
  if (others.length === 0) return all[0];
  // Deterministic pick (avoids SSR/CSR hydration mismatch). Same caster always
  // gets the same opponent; multiplier 7919 (prime) shuffles ids well.
  const idx = (casterId * 7919) % others.length;
  return others[idx];
}

export default async function CastPage({ params }: PageProps) {
  const { name } = await params;
  const pokemon = getPokemonByName(name);
  if (!pokemon) notFound();

  const moves = pickTopMoves(pokemon.moves ?? []);
  const target = pickTarget(pokemon.id);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Link href={`/pokemon/${pokemon.name}`} className={styles.back}>
          ← Quay lại trang chi tiết
        </Link>
        <h1 className={styles.title}>
          <span className={styles.id}>#{String(pokemon.id).padStart(3, '0')}</span>
          {pokemon.name}
          <span className={styles.vsBadge}>VS</span>
          <span className={styles.targetName}>{target.name}</span>
        </h1>
      </header>

      {moves.length === 0 ? (
        <p className={styles.empty}>{pokemon.name} không có chiêu nào trong Gen 1 Yellow.</p>
      ) : (
        <CastStudio caster={pokemon} moves={moves} target={target} />
      )}
    </main>
  );
}

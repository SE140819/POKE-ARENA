import { existsSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArenaScene } from '@/components/ArenaScene/ArenaSceneLazy';
import { getAllPokemon, getPokemonByName } from '@/lib/pokemon';
import styles from './page.module.css';

interface PageProps {
  params: Promise<{ name: string }>;
}

function findModelUrl(name: string): string | undefined {
  const file = join(process.cwd(), 'public', 'models', `${name}.glb`);
  return existsSync(file) ? `/models/${name}.glb` : undefined;
}

export function generateStaticParams() {
  return getAllPokemon().map((p) => ({ name: p.name }));
}

export async function generateMetadata({ params }: PageProps) {
  const { name } = await params;
  const pokemon = getPokemonByName(name);
  if (!pokemon) return { title: 'Arena — Pokedex' };
  return { title: `Arena: ${pokemon.name} — Pokedex` };
}

export default async function ArenaPage({ params }: PageProps) {
  const { name } = await params;
  const pokemon = getPokemonByName(name);
  if (!pokemon) notFound();

  const modelUrl = findModelUrl(pokemon.name);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Link href={`/pokemon/${pokemon.name}`} className={styles.back}>
          ← Quay lại trang chi tiết
        </Link>
        <h1 className={styles.title}>
          <span className={styles.id}>#{String(pokemon.id).padStart(3, '0')}</span>
          {pokemon.name}
          {modelUrl && <span className={styles.badge}>3D mesh</span>}
        </h1>
        <div className={styles.types}>
          {pokemon.types.map((t) => (
            <span key={t} className={`type-${t} ${styles.typeChip}`}>{t}</span>
          ))}
        </div>
      </header>

      <section className={styles.canvasWrap}>
        <ArenaScene pokemon={pokemon} modelUrl={modelUrl} />
        <div className={styles.hint}>
          {modelUrl
            ? 'Mesh 3D thật · kéo chuột xoay · cuộn zoom'
            : 'Sprite 2D · kéo chuột xoay · cuộn zoom'}
        </div>
      </section>
    </main>
  );
}

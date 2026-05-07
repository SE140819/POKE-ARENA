import { existsSync } from 'node:fs';
import { join } from 'node:path';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StatBar } from '@/components/StatBar/StatBar';
import { PixelSprites } from '@/components/PixelSprites/PixelSprites';
import { MovesList } from '@/components/MovesList/MovesList';
import { getAllPokemon, getPokemonByName, getPixelSprites } from '@/lib/pokemon';
import styles from './page.module.css';

function findPublicAsset(rel: string): string | undefined {
  return existsSync(join(process.cwd(), 'public', rel)) ? `/${rel}` : undefined;
}

function findCustomSprite(dir: string, name: string): { url: string; animated?: boolean } | undefined {
  const webp = findPublicAsset(`${dir}/${name}.webp`);
  if (webp) return { url: webp, animated: true };
  const gif = findPublicAsset(`${dir}/${name}.gif`);
  if (gif) return { url: gif, animated: true };
  const png = findPublicAsset(`${dir}/${name}.png`);
  if (png) return { url: png };
  return undefined;
}

interface PageProps {
  params: Promise<{ name: string }>;
}

export function generateStaticParams() {
  return getAllPokemon().map((p) => ({ name: p.name }));
}

export async function generateMetadata({ params }: PageProps) {
  const { name } = await params;
  const pokemon = getPokemonByName(name);
  if (!pokemon) return { title: 'Không tìm thấy — Pokedex' };
  return {
    title: `#${String(pokemon.id).padStart(3, '0')} ${pokemon.name} — Pokedex`,
    description: pokemon.description,
  };
}

export default async function PokemonDetailPage({ params }: PageProps) {
  const { name } = await params;
  const pokemon = getPokemonByName(name);
  if (!pokemon) notFound();

  const primaryType = pokemon.types[0];
  const heightM = (pokemon.height / 10).toFixed(1);
  const weightKg = (pokemon.weight / 10).toFixed(1);

  return (
    <main className={styles.main}>
      <div className={styles.topRow}>
        <Link href="/" className={styles.back}>← Quay lại Pokedex</Link>
        <div className={styles.actionRow}>
          <Link href={`/pokemon/${name}/cast`} className={styles.castBtn}>
            ⚔ Ra chiêu
          </Link>
          <Link href={`/pokemon/${name}/arena`} className={styles.arenaBtn}>
            Vào Arena 3D →
          </Link>
        </div>
      </div>

      <article className={styles.card} data-type={primaryType}>
        <div className={styles.imageCol}>
          <span className={styles.id}>#{String(pokemon.id).padStart(3, '0')}</span>
          <Image
            src={pokemon.sprites.official ?? pokemon.sprites.default}
            alt={pokemon.name}
            width={320}
            height={320}
            priority
          />
        </div>

        <div className={styles.infoCol}>
          <h1 className={styles.name}>{pokemon.name}</h1>
          <div className={styles.types}>
            {pokemon.types.map((t) => (
              <span key={t} className={`type-${t} ${styles.typeChip}`}>{t}</span>
            ))}
          </div>

          {pokemon.description && <p className={styles.description}>{pokemon.description}</p>}

          <div className={styles.metaGrid}>
            <div className={styles.metaCell}>
              <span className={styles.metaLabel}>Chiều cao</span>
              <span className={styles.metaValue}>{heightM} m</span>
            </div>
            <div className={styles.metaCell}>
              <span className={styles.metaLabel}>Cân nặng</span>
              <span className={styles.metaValue}>{weightKg} kg</span>
            </div>
            <div className={styles.metaCell}>
              <span className={styles.metaLabel}>Kỹ năng</span>
              <span className={styles.metaValue}>
                {pokemon.abilities.map((a) => a.replace(/-/g, ' ')).join(', ')}
              </span>
            </div>
          </div>

          <section className={styles.stats}>
            <h2 className={styles.statsTitle}>Chỉ số gốc</h2>
            <StatBar label="HP" value={pokemon.stats.hp} />
            <StatBar label="Tấn công" value={pokemon.stats.attack} />
            <StatBar label="Phòng thủ" value={pokemon.stats.defense} />
            <StatBar label="Tấn công ĐB" value={pokemon.stats.specialAttack} />
            <StatBar label="Phòng thủ ĐB" value={pokemon.stats.specialDefense} />
            <StatBar label="Tốc độ" value={pokemon.stats.speed} />
          </section>
        </div>
      </article>

      <PixelSprites
        sprites={getPixelSprites(pokemon.id)}
        pokemonName={pokemon.name}
        customSprite={findCustomSprite('pixel-generated', pokemon.name)}
        aiSprite={findCustomSprite('pixel-ai', pokemon.name)}
      />

      <MovesList moves={pokemon.moves ?? []} />
    </main>
  );
}

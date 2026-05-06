import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StatBar } from '@/components/StatBar/StatBar';
import { getAllPokemon, getPokemonByName } from '@/lib/pokemon';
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
        <Link href={`/pokemon/${name}/arena`} className={styles.arenaBtn}>
          Vào Arena 3D →
        </Link>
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
    </main>
  );
}

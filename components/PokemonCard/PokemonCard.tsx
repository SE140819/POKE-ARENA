import Image from 'next/image';
import Link from 'next/link';
import type { Pokemon } from '@/lib/types';
import styles from './PokemonCard.module.css';

interface Props {
  pokemon: Pokemon;
}

export function PokemonCard({ pokemon }: Props) {
  const primaryType = pokemon.types[0];
  return (
    <Link href={`/pokemon/${pokemon.name}`} className={styles.card} data-type={primaryType}>
      <span className={styles.id}>#{String(pokemon.id).padStart(3, '0')}</span>
      <div className={styles.imageWrap}>
        <Image
          src={pokemon.sprites.official ?? pokemon.sprites.default}
          alt={pokemon.name}
          width={160}
          height={160}
          priority={pokemon.id <= 12}
        />
      </div>
      <h3 className={styles.name}>{pokemon.name}</h3>
      <div className={styles.types}>
        {pokemon.types.map((t) => (
          <span key={t} className={`type-${t} ${styles.typeChip}`}>{t}</span>
        ))}
      </div>
    </Link>
  );
}

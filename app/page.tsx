import { Suspense } from 'react';
import Link from 'next/link';
import { PokemonCard } from '@/components/PokemonCard/PokemonCard';
import { SearchBar } from '@/components/SearchBar/SearchBar';
import { TypeFilter } from '@/components/TypeFilter/TypeFilter';
import { Pagination } from '@/components/Pagination/Pagination';
import { filterPokemon, paginate, TYPE_LIST } from '@/lib/pokemon';
import type { PokemonType } from '@/lib/types';
import styles from './page.module.css';

const PAGE_SIZE = 24;

interface PageProps {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const query = sp.q ?? '';
  const typeParam = sp.type;
  const type = typeParam && (TYPE_LIST as string[]).includes(typeParam)
    ? (typeParam as PokemonType)
    : undefined;
  const page = Math.max(1, Number(sp.page ?? '1') || 1);

  const filtered = filterPokemon({ query, type });
  const result = paginate(filtered, page, PAGE_SIZE);

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>POKE-ARENA Pokedex</h1>
        <p className={styles.subtitle}>Thế hệ 1 — {filtered.length} / 151 Pokemon</p>
        <div className={styles.navLinks}>
          <Link href="/arena" className={styles.galleryLink}>Arena 3D Gallery →</Link>
          <Link href="/trainers" className={styles.trainersLink}>Trainers →</Link>
        </div>
      </header>

      <section className={styles.controls}>
        <Suspense fallback={null}>
          <SearchBar />
        </Suspense>
        <Suspense fallback={null}>
          <TypeFilter />
        </Suspense>
      </section>

      {result.items.length === 0 ? (
        <p className={styles.empty}>Không có Pokemon nào khớp với bộ lọc.</p>
      ) : (
        <section className={styles.grid}>
          {result.items.map((p) => (
            <PokemonCard key={p.id} pokemon={p} />
          ))}
        </section>
      )}

      <Suspense fallback={null}>
        <Pagination page={result.page} pageCount={result.pageCount} />
      </Suspense>
    </main>
  );
}

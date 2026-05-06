import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import Image from 'next/image';
import Link from 'next/link';
import { getAllPokemon } from '@/lib/pokemon';
import styles from './page.module.css';

export const metadata = {
  title: 'Arena Gallery — Pokedex',
  description: 'Tất cả Pokemon đã có model 3D',
};

export const dynamic = 'force-dynamic';

function listGeneratedNames(): Set<string> {
  const dir = join(process.cwd(), 'public', 'models');
  if (!existsSync(dir)) return new Set();
  return new Set(
    readdirSync(dir)
      .filter((f) => f.toLowerCase().endsWith('.glb'))
      .map((f) => f.replace(/\.glb$/i, '')),
  );
}

export default function ArenaGalleryPage() {
  const generated = listGeneratedNames();
  const all = getAllPokemon();
  const items = all.filter((p) => generated.has(p.name));

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Link href="/" className={styles.back}>← Quay lại Pokedex</Link>
        <h1 className={styles.title}>Arena Gallery</h1>
        <p className={styles.subtitle}>
          {items.length} Pokemon đã có mesh 3D · click để xem trong arena
        </p>
      </header>

      {items.length === 0 ? (
        <p className={styles.empty}>Chưa có Pokemon nào được generate. Chạy <code>npm run gen3d</code> trước.</p>
      ) : (
        <section className={styles.grid}>
          {items.map((p) => (
            <Link key={p.id} href={`/pokemon/${p.name}/arena`} className={styles.card} data-type={p.types[0]}>
              <span className={styles.id}>#{String(p.id).padStart(3, '0')}</span>
              <span className={styles.badge}>3D</span>
              <div className={styles.imageWrap}>
                <Image
                  src={p.sprites.official ?? p.sprites.default}
                  alt={p.name}
                  width={150}
                  height={150}
                />
              </div>
              <h3 className={styles.name}>{p.name}</h3>
              <div className={styles.types}>
                {p.types.map((t) => (
                  <span key={t} className={`type-${t} ${styles.typeChip}`}>{t}</span>
                ))}
              </div>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import { getAllTrainers, getTrainerSpriteUrl } from '@/lib/trainers';
import styles from './page.module.css';

function trainerSpriteUrl(slug: string): string {
  const localWebp = join(process.cwd(), 'public', 'trainers', `${slug}.webp`);
  if (existsSync(localWebp)) return `/trainers/${slug}.webp`;
  return getTrainerSpriteUrl(slug);
}

export const metadata = {
  title: 'Trainers — Pokedex',
  description: 'Tất cả Trainer của vùng Kanto',
};

export default function TrainersPage() {
  const trainers = getAllTrainers();

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <Link href="/" className={styles.back}>← Quay lại Pokedex</Link>
        <h1 className={styles.title}>Trainers Kanto</h1>
        <p className={styles.subtitle}>{trainers.length} trainer · click để xem team chi tiết</p>
      </header>

      <section className={styles.grid}>
        {trainers.map((t) => (
          <Link key={t.id} href={`/trainers/${t.id}`} className={styles.card}>
            <div className={styles.imageWrap}>
              <img
                src={trainerSpriteUrl(t.spriteSlug)}
                alt={t.name}
                className={styles.spriteImg}
                loading="lazy"
              />
            </div>
            <div className={styles.info}>
              <h3 className={styles.name}>{t.name}</h3>
              <p className={styles.role}>{t.title}</p>
              <span className={styles.teamCount}>{t.team.length} Pokemon</span>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}

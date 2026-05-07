import { existsSync } from 'node:fs';
import { join } from 'node:path';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllTrainers, getTrainerById, getTrainerSpriteUrl } from '@/lib/trainers';
import { getPokemonByName } from '@/lib/pokemon';
import styles from './page.module.css';

function trainerSpriteUrl(slug: string): string {
  const localWebp = join(process.cwd(), 'public', 'trainers', `${slug}.webp`);
  if (existsSync(localWebp)) return `/trainers/${slug}.webp`;
  return getTrainerSpriteUrl(slug);
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return getAllTrainers().map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  const trainer = getTrainerById(id);
  if (!trainer) return { title: 'Trainer không tìm thấy' };
  return {
    title: `${trainer.name} — ${trainer.title}`,
    description: trainer.description,
  };
}

export default async function TrainerDetailPage({ params }: PageProps) {
  const { id } = await params;
  const trainer = getTrainerById(id);
  if (!trainer) notFound();

  return (
    <main className={styles.main}>
      <Link href="/trainers" className={styles.back}>← Quay lại danh sách Trainer</Link>

      <article className={styles.card}>
        <div className={styles.imageCol}>
          <img
            src={trainerSpriteUrl(trainer.spriteSlug)}
            alt={trainer.name}
            className={styles.spriteImg}
          />
        </div>

        <div className={styles.infoCol}>
          <h1 className={styles.name}>{trainer.name}</h1>
          <p className={styles.title}>{trainer.title}</p>
          <p className={styles.region}>{trainer.region}</p>
          {trainer.description && <p className={styles.description}>{trainer.description}</p>}
        </div>
      </article>

      <section className={styles.teamSection}>
        <h2 className={styles.teamHeading}>Đội hình ({trainer.team.length})</h2>
        <div className={styles.team}>
          {trainer.team.map((member, idx) => {
            const p = getPokemonByName(member.pokemon);
            if (!p) {
              return (
                <div key={`missing-${idx}`} className={styles.teamCard}>
                  <span className={styles.unknown}>Pokemon không xác định: {member.pokemon}</span>
                </div>
              );
            }
            return (
              <Link
                key={`${p.name}-${idx}`}
                href={`/pokemon/${p.name}/cast`}
                className={styles.teamCard}
                data-type={p.types[0]}
              >
                <span className={styles.level}>Lv {member.level}</span>
                <Image
                  src={p.sprites.official ?? p.sprites.default}
                  alt={p.name}
                  width={120}
                  height={120}
                />
                <span className={styles.memberName}>{p.name}</span>
                <div className={styles.types}>
                  {p.types.map((t) => (
                    <span key={t} className={`type-${t} ${styles.typeChip}`}>{t}</span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}

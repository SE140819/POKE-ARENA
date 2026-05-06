import type { PixelSprite } from '@/lib/pokemon';
import styles from './PixelSprites.module.css';

export interface CustomSprite {
  url: string;
  animated?: boolean;
}

interface Props {
  sprites: PixelSprite[];
  pokemonName: string;
  customSprite?: CustomSprite;
  aiSprite?: CustomSprite;
}

export function PixelSprites({ sprites, pokemonName, customSprite, aiSprite }: Props) {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Pixel sprites qua các thế hệ</h2>
      <div className={styles.grid}>
        {customSprite && (
          <figure className={`${styles.cell} ${styles.customCell}`}>
            <div className={styles.imgWrap}>
              <img src={customSprite.url} alt={`${pokemonName} pixelized`} className={styles.img} />
            </div>
            <figcaption className={styles.caption}>
              <span className={styles.gen}>Custom</span>
              <span className={styles.label}>
                Pixelize từ artwork
                <span className={styles.customBadge}>PIL</span>
                {customSprite.animated && <span className={styles.animated}>animated</span>}
              </span>
            </figcaption>
          </figure>
        )}
        {aiSprite && (
          <figure className={`${styles.cell} ${styles.customCell}`}>
            <div className={styles.imgWrap}>
              <img src={aiSprite.url} alt={`${pokemonName} AI pixel`} className={styles.img} />
            </div>
            <figcaption className={styles.caption}>
              <span className={styles.gen}>Custom</span>
              <span className={styles.label}>
                AI generate
                <span className={styles.aiBadge}>AI</span>
                {aiSprite.animated && <span className={styles.animated}>animated</span>}
              </span>
            </figcaption>
          </figure>
        )}
        {sprites.map((s) => (
          <figure key={s.url} className={styles.cell}>
            <div className={styles.imgWrap}>
              <img
                src={s.url}
                alt={`${pokemonName} sprite ${s.label}`}
                loading="lazy"
                className={styles.img}
              />
            </div>
            <figcaption className={styles.caption}>
              <span className={styles.gen}>{s.generation}</span>
              <span className={styles.label}>
                {s.label}
                {s.animated && <span className={styles.animated}>animated</span>}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

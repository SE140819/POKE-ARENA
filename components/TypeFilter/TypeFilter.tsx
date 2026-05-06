'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { TYPE_LIST } from '@/lib/pokemon';
import styles from './TypeFilter.module.css';

export function TypeFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get('type') ?? '';

  function selectType(type: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (active === type) params.delete('type');
    else params.set('type', type);
    params.delete('page');
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div className={styles.row} role="group" aria-label="Lọc theo hệ">
      <button
        type="button"
        className={`${styles.chip} ${active === '' ? styles.active : ''}`}
        onClick={() => selectType('')}
      >
        tất cả
      </button>
      {TYPE_LIST.map((t) => (
        <button
          key={t}
          type="button"
          className={`type-${t} ${styles.chip} ${active === t ? styles.active : ''}`}
          onClick={() => selectType(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

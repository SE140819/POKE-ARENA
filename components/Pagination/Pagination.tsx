'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import styles from './Pagination.module.css';

interface Props {
  page: number;
  pageCount: number;
}

export function Pagination({ page, pageCount }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function goTo(target: number) {
    if (target < 1 || target > pageCount) return;
    const params = new URLSearchParams(searchParams.toString());
    if (target === 1) params.delete('page');
    else params.set('page', String(target));
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: true });
  }

  if (pageCount <= 1) return null;

  const pages = buildPageList(page, pageCount);

  return (
    <nav className={styles.wrap} aria-label="Phân trang">
      <button
        type="button"
        className={styles.btn}
        onClick={() => goTo(page - 1)}
        disabled={page <= 1}
      >
        ← Trước
      </button>
      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`gap-${i}`} className={styles.gap}>…</span>
        ) : (
          <button
            key={p}
            type="button"
            className={`${styles.btn} ${p === page ? styles.active : ''}`}
            onClick={() => goTo(p)}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        className={styles.btn}
        onClick={() => goTo(page + 1)}
        disabled={page >= pageCount}
      >
        Sau →
      </button>
    </nav>
  );
}

function buildPageList(page: number, total: number): (number | '...')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const list: (number | '...')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) list.push('...');
  for (let i = start; i <= end; i++) list.push(i);
  if (end < total - 1) list.push('...');
  list.push(total);
  return list;
}

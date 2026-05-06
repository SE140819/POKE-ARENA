import type { Move } from '@/lib/types';
import styles from './MovesList.module.css';

interface Props {
  moves: Move[];
}

const LEARN_METHOD_LABEL: Record<string, string> = {
  'level-up': 'Khi lên cấp',
  machine: 'TM / HM',
  egg: 'Egg moves',
  tutor: 'Move tutor',
};

const DAMAGE_CLASS_LABEL: Record<string, string> = {
  physical: 'Vật lý',
  special: 'Đặc biệt',
  status: 'Trạng thái',
};

const METHOD_ORDER = ['level-up', 'machine', 'egg', 'tutor'];

function groupMoves(moves: Move[]): Record<string, Move[]> {
  const groups: Record<string, Move[]> = {};
  for (const m of moves) {
    (groups[m.learnMethod] ??= []).push(m);
  }
  for (const [method, list] of Object.entries(groups)) {
    if (method === 'level-up') {
      list.sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
  }
  return groups;
}

function fmtName(name: string): string {
  return name.replace(/-/g, ' ');
}

export function MovesList({ moves }: Props) {
  if (!moves || moves.length === 0) {
    return null;
  }
  const groups = groupMoves(moves);
  const sections = METHOD_ORDER.filter((k) => groups[k]?.length);
  const otherKeys = Object.keys(groups).filter((k) => !METHOD_ORDER.includes(k));

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>
        Chiêu thức <span className={styles.subTitle}>(Gen 1 — Yellow)</span>
      </h2>

      {[...sections, ...otherKeys].map((method) => {
        const list = groups[method];
        const isLevelUp = method === 'level-up';
        return (
          <details key={method} className={styles.group} open={isLevelUp}>
            <summary className={styles.summary}>
              <span className={styles.groupTitle}>
                {LEARN_METHOD_LABEL[method] ?? method}
              </span>
              <span className={styles.count}>{list.length}</span>
            </summary>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {isLevelUp && <th className={styles.levelCol}>Lv</th>}
                    <th>Tên</th>
                    <th>Hệ</th>
                    <th>Loại</th>
                    <th className={styles.numCol}>Power</th>
                    <th className={styles.numCol}>Acc</th>
                    <th className={styles.numCol}>PP</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((m, idx) => (
                    <tr key={`${m.name}-${idx}`}>
                      {isLevelUp && <td className={styles.levelCol}>{m.level || '—'}</td>}
                      <td className={styles.moveName}>{fmtName(m.name)}</td>
                      <td>
                        <span className={`type-${m.type} ${styles.typeChip}`}>{m.type}</span>
                      </td>
                      <td>
                        <span className={`${styles.dmgClass} ${styles[m.damageClass] ?? ''}`}>
                          {DAMAGE_CLASS_LABEL[m.damageClass] ?? m.damageClass}
                        </span>
                      </td>
                      <td className={styles.numCol}>{m.power ?? '—'}</td>
                      <td className={styles.numCol}>{m.accuracy != null ? `${m.accuracy}%` : '—'}</td>
                      <td className={styles.numCol}>{m.pp ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        );
      })}
    </section>
  );
}

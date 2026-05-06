import styles from './StatBar.module.css';

interface Props {
  label: string;
  value: number;
  max?: number;
}

export function StatBar({ label, value, max = 255 }: Props) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value}</span>
      <div className={styles.track}>
        <div
          className={styles.fill}
          style={{ width: `${pct}%`, background: colorFor(value) }}
        />
      </div>
    </div>
  );
}

function colorFor(value: number): string {
  if (value < 50) return '#ef4444';
  if (value < 80) return '#f59e0b';
  if (value < 110) return '#10b981';
  return '#3b82f6';
}

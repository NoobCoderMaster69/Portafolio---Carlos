import styles from './AnimatedGrid.module.css';

interface AnimatedGridProps {
  fade: 'bottom' | 'both';
}

export default function AnimatedGrid({ fade }: AnimatedGridProps) {
  const maskClass = fade === 'bottom' ? styles.fadeBottom : styles.fadeBoth;

  return (
    <div className={`${styles.gridRoot} ${maskClass}`} aria-hidden="true">
      <div className={styles.verticalLines} />
      <div className={styles.horizontalLines} />
    </div>
  );
}

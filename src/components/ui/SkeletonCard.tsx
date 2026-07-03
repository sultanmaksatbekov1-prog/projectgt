import styles from './SkeletonCard.module.css';

interface SkeletonCardProps {
  variant?: 'place' | 'review';
}

const SkeletonCard = ({ variant = 'place' }: SkeletonCardProps) => (
  <div className={`${styles.card} ${styles[variant]}`} aria-hidden="true">
    <div className={styles.image} />
    <div className={styles.body}>
      <div className={`${styles.line} ${styles.lineTitle}`} />
      <div className={`${styles.line} ${styles.lineMeta}`} />
      {variant === 'review' && <div className={`${styles.line} ${styles.lineText}`} />}
    </div>
  </div>
);

export default SkeletonCard;

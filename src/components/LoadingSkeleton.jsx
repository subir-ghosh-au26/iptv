import styles from './LoadingSkeleton.module.css';

export function ChannelCardSkeleton() {
  return (
    <div className={styles.card}>
      <div className={`${styles.thumbnail} skeleton`}></div>
      <div className={styles.info}>
        <div className={`${styles.title} skeleton`}></div>
        <div className={`${styles.meta} skeleton`}></div>
      </div>
    </div>
  );
}

export function ChannelGridSkeleton({ count = 12 }) {
  return (
    <div className="grid-channels">
      {Array.from({ length: count }).map((_, i) => (
        <ChannelCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function PlayerSkeleton() {
  return (
    <div className={styles.player}>
      <div className={`${styles.playerInner} skeleton`}></div>
    </div>
  );
}

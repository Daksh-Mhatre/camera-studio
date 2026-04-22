import styles from './LevelIndicator.module.css';

export default function LevelIndicator({ gamma = 0, supported = false }) {
  // gamma: left-right tilt in degrees (-90 to +90)
  const tilt = Math.max(-45, Math.min(45, gamma));
  const isLevel = Math.abs(tilt) < 1.5;
  const offsetX = (tilt / 45) * 40; // pixels

  return (
    <div className={styles.container} aria-label={`Level indicator: ${tilt.toFixed(1)}°`}>
      <div className={styles.track}>
        <div
          className={`${styles.bubble} ${isLevel ? styles.level : ''}`}
          style={{ transform: `translateX(${offsetX}px)` }}
        />
        <div className={styles.center} />
      </div>
      {!supported && (
        <span className={styles.noSupport}>No orientation sensor</span>
      )}
      {supported && (
        <span className={styles.value}>{tilt > 0 ? '+' : ''}{tilt.toFixed(1)}°</span>
      )}
    </div>
  );
}

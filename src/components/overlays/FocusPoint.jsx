import { useState, useCallback } from 'react';
import styles from './FocusPoint.module.css';

export default function FocusPoint({ onFocusAt, enabled }) {
  const [point, setPoint] = useState(null);
  const [animating, setAnimating] = useState(false);

  const handleClick = useCallback((e) => {
    if (!enabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setPoint({ x, y });
    setAnimating(true);
    onFocusAt?.({ x: x / 100, y: y / 100 });

    setTimeout(() => setAnimating(false), 800);
    setTimeout(() => setPoint(null), 2000);
  }, [enabled, onFocusAt]);

  return (
    <div
      className={`${styles.overlay} ${enabled ? styles.clickable : ''}`}
      onClick={handleClick}
      aria-label="Tap to focus"
    >
      {point && (
        <div
          className={`${styles.indicator} ${animating ? styles.animating : styles.locked}`}
          style={{ left: `${point.x}%`, top: `${point.y}%` }}
          aria-hidden="true"
        >
          <div className={styles.square} />
          <div className={styles.cornerTL} />
          <div className={styles.cornerTR} />
          <div className={styles.cornerBL} />
          <div className={styles.cornerBR} />
        </div>
      )}
    </div>
  );
}

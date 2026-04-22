import styles from './DragOverlay.module.css';

export default function DragOverlay({ visible }) {
  if (!visible) return null;
  return (
    <div className={styles.overlay} aria-hidden="true">
      <div className={styles.inner}>
        <span className={styles.icon}>↓</span>
        <p className={styles.label}>Drop image or video to import</p>
        <p className={styles.hint}>JPEG · PNG · WebP · MP4 · WebM</p>
      </div>
    </div>
  );
}

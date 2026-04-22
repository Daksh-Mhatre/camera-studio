import styles from './GridOverlay.module.css';
import { GRID_MODES } from '../../constants';

export default function GridOverlay({ mode }) {
  if (!mode || mode === GRID_MODES.NONE) return null;

  return (
    <div className={styles.overlay} aria-hidden="true">
      {mode === GRID_MODES.THIRDS && <ThirdsGrid />}
      {mode === GRID_MODES.SQUARE && <SquareGrid />}
      {mode === GRID_MODES.CENTER && <CenterCross />}
      {mode === GRID_MODES.GOLDEN && <GoldenRatio />}
    </div>
  );
}

function ThirdsGrid() {
  return (
    <svg className={styles.svg} viewBox="0 0 100 100" preserveAspectRatio="none">
      {/* Vertical lines */}
      <line x1="33.33" y1="0" x2="33.33" y2="100" />
      <line x1="66.66" y1="0" x2="66.66" y2="100" />
      {/* Horizontal lines */}
      <line x1="0" y1="33.33" x2="100" y2="33.33" />
      <line x1="0" y1="66.66" x2="100" y2="66.66" />
      {/* Intersection dots */}
      <circle cx="33.33" cy="33.33" r="0.6" className={styles.dot} />
      <circle cx="66.66" cy="33.33" r="0.6" className={styles.dot} />
      <circle cx="33.33" cy="66.66" r="0.6" className={styles.dot} />
      <circle cx="66.66" cy="66.66" r="0.6" className={styles.dot} />
    </svg>
  );
}

function SquareGrid() {
  return (
    <svg className={styles.svg} viewBox="0 0 100 100" preserveAspectRatio="none">
      {[25, 50, 75].map(x => (
        <line key={`v${x}`} x1={x} y1="0" x2={x} y2="100" />
      ))}
      {[25, 50, 75].map(y => (
        <line key={`h${y}`} x1="0" y1={y} x2="100" y2={y} />
      ))}
    </svg>
  );
}

function CenterCross() {
  return (
    <svg className={styles.svg} viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1="50" y1="0" x2="50" y2="100" />
      <line x1="0" y1="50" x2="100" y2="50" />
      {/* Center circle */}
      <circle cx="50" cy="50" r="3" fill="none" strokeWidth="0.3" />
      <circle cx="50" cy="50" r="0.5" className={styles.dot} />
    </svg>
  );
}

function GoldenRatio() {
  // Golden ratio ≈ 0.618
  const g = 61.8;
  const g2 = 100 - g;
  return (
    <svg className={styles.svg} viewBox="0 0 100 100" preserveAspectRatio="none">
      <line x1={g2} y1="0" x2={g2} y2="100" />
      <line x1={g} y1="0" x2={g} y2="100" />
      <line x1="0" y1={g2} x2="100" y2={g2} />
      <line x1="0" y1={g} x2="100" y2={g} />
    </svg>
  );
}

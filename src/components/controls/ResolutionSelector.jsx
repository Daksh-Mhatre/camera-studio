import styles from './ResolutionSelector.module.css';
import { RESOLUTIONS, FRAME_RATES } from '../../constants';

export default function ResolutionSelector({
  targetWidth, targetHeight, targetFrameRate,
  onResolutionChange, onFrameRateChange,
}) {
  return (
    <div className={styles.wrap}>
      {/* Resolution dropdown */}
      <div className={styles.field}>
        <label className={styles.label} htmlFor="res-select">Resolution</label>
        <div className={styles.selectWrap}>
          <select
            id="res-select"
            className={styles.select}
            value={`${targetWidth}x${targetHeight}`}
            onChange={e => {
              const [w, h] = e.target.value.split('x').map(Number);
              onResolutionChange(w, h);
            }}
          >
            {RESOLUTIONS.map(r => (
              <option key={r.label} value={`${r.width}x${r.height}`}>
                {r.label}
              </option>
            ))}
            <option value={`${targetWidth}x${targetHeight}`} hidden>
              {targetWidth}×{targetHeight}
            </option>
          </select>
          <span className={styles.arrow}>▾</span>
        </div>
      </div>

      {/* Frame rate pills */}
      <div className={styles.field}>
        <span className={styles.label}>Frame Rate</span>
        <div className={styles.pills}>
          {FRAME_RATES.map(fps => (
            <button
              key={fps}
              className={`${styles.pill} ${targetFrameRate === fps ? styles.activePill : ''}`}
              onClick={() => onFrameRateChange(fps)}
              aria-pressed={targetFrameRate === fps}
            >
              {fps}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

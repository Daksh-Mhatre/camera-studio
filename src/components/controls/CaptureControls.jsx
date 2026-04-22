import styles from './CaptureControls.module.css';
import { IMAGE_FORMATS, TIMER_OPTIONS } from '../../constants';

export default function CaptureControls({
  onCapture,
  onBurst,
  isCapturing,
  timerDuration,
  onTimerChange,
  timerActive,
  timerCount,
  mirror,
  onMirrorToggle,
  imageFormat,
  imageQuality,
  imageExt,
  onFormatChange,
}) {
  const currentFormatLabel = IMAGE_FORMATS.find(f => f.value === imageFormat && Math.abs(f.quality - imageQuality) < 0.05)?.label || 'JPEG';

  return (
    <div className={styles.panel}>
      {/* Main capture button */}
      <div className={styles.captureRow}>
        <button
          className={`${styles.captureBtn} ${isCapturing ? styles.capturing : ''}`}
          onClick={onCapture}
          disabled={isCapturing || timerActive}
          aria-label="Capture photo (Space)"
        >
          <span className={styles.captureRing}>
            <span className={styles.captureInner} />
          </span>
        </button>

        {/* Burst */}
        <button
          className={styles.burstBtn}
          onClick={onBurst}
          disabled={isCapturing || timerActive}
          title="Burst capture (5 frames)"
          aria-label="Burst capture"
        >
          <span className={styles.burstIcon}>⬛⬛⬛</span>
          <span className={styles.btnLabel}>Burst</span>
        </button>
      </div>

      {/* Timer */}
      <div className={styles.optionRow}>
        <span className={styles.optLabel}>Timer</span>
        <div className={styles.timerBtns}>
          {TIMER_OPTIONS.map(t => (
            <button
              key={t}
              className={`${styles.timerBtn} ${timerDuration === t ? styles.active : ''}`}
              onClick={() => onTimerChange(t)}
            >
              {t === 0 ? 'Off' : `${t}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Mirror */}
      <div className={styles.optionRow}>
        <span className={styles.optLabel}>Mirror Preview</span>
        <button
          className={`${styles.toggleBtn} ${mirror ? styles.toggleOn : ''}`}
          onClick={onMirrorToggle}
          role="switch"
          aria-checked={mirror}
        >
          <span className={styles.toggleThumb} />
        </button>
      </div>

      {/* Format */}
      <div className={styles.optionRow}>
        <span className={styles.optLabel}>Format</span>
        <div className={styles.selectWrap}>
          <select
            className={styles.select}
            value={`${imageFormat}|${imageQuality}`}
            onChange={e => {
              const [fmt, q] = e.target.value.split('|');
              const found = IMAGE_FORMATS.find(f => f.value === fmt && Math.abs(f.quality - parseFloat(q)) < 0.05);
              if (found) onFormatChange(found);
            }}
            aria-label="Image format"
          >
            {IMAGE_FORMATS.map(f => (
              <option key={`${f.value}|${f.quality}`} value={`${f.value}|${f.quality}`}>
                {f.label}
              </option>
            ))}
          </select>
          <span className={styles.arrow}>▾</span>
        </div>
      </div>

      {/* Timer countdown overlay hint */}
      {timerActive && timerCount > 0 && (
        <div className={styles.timerHint}>
          Capturing in {timerCount}s…
        </div>
      )}
    </div>
  );
}

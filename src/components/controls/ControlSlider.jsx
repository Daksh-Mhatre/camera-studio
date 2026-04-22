import styles from './ControlSlider.module.css';

export default function ControlSlider({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  disabled = false,
  unit = '',
  formatValue,
  centerZero = false, // show center-point indicator
}) {
  const display = formatValue ? formatValue(value) : `${Number(value).toFixed(step < 1 ? 1 : 0)}${unit}`;

  // Calculate fill percentage for track
  let fillPct;
  if (centerZero) {
    const center = (0 - min) / (max - min) * 100;
    const pos = (value - min) / (max - min) * 100;
    fillPct = { left: `${Math.min(center, pos)}%`, width: `${Math.abs(pos - center)}%` };
  }

  return (
    <div className={`${styles.slider} ${disabled ? styles.disabled : ''}`}>
      <div className={styles.header}>
        <label className={styles.label}>{label}</label>
        <span className={styles.value}>{display}</span>
      </div>
      <div className={styles.trackWrap}>
        {centerZero && fillPct && (
          <div className={styles.centerFill} style={fillPct} />
        )}
        {centerZero && (
          <div className={styles.centerMark} style={{ left: `${((0 - min) / (max - min)) * 100}%` }} />
        )}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          disabled={disabled}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
        />
      </div>
    </div>
  );
}

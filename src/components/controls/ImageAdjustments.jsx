import ControlSlider from './ControlSlider';
import styles from './ImageAdjustments.module.css';
import { DEFAULT_ADJUSTMENTS, SHOOTING_PRESETS } from '../../constants';

const TONE_CONTROLS = [
  { key: 'exposure',   label: 'Exposure',   min: -3,   max: 3,   step: 0.05, centerZero: true,
    formatValue: v => v >= 0 ? `+${v.toFixed(2)} EV` : `${v.toFixed(2)} EV` },
  { key: 'highlights', label: 'Highlights', min: -100, max: 100, step: 1, centerZero: true },
  { key: 'shadows',    label: 'Shadows',    min: -100, max: 100, step: 1, centerZero: true },
  { key: 'whites',     label: 'Whites',     min: -100, max: 100, step: 1, centerZero: true },
  { key: 'blacks',     label: 'Blacks',     min: -100, max: 100, step: 1, centerZero: true },
  { key: 'contrast',   label: 'Contrast',   min: -100, max: 100, step: 1, centerZero: true },
  { key: 'brightness', label: 'Brightness', min: -100, max: 100, step: 1, centerZero: true },
];

const COLOR_CONTROLS = [
  { key: 'saturation',  label: 'Saturation',  min: -100, max: 100, step: 1, centerZero: true },
  { key: 'vibrance',    label: 'Vibrance',    min: -100, max: 100, step: 1, centerZero: true },
  { key: 'temperature', label: 'Temperature', min: -100, max: 100, step: 1, centerZero: true,
    formatValue: v => v > 0 ? `+${v} Warm` : v < 0 ? `${v} Cool` : '0 Neutral' },
  { key: 'tint',        label: 'Tint',        min: -100, max: 100, step: 1, centerZero: true,
    formatValue: v => v > 0 ? `+${v} Mag` : v < 0 ? `${v} Green` : '0' },
];

const DETAIL_CONTROLS = [
  { key: 'clarity',    label: 'Clarity',    min: -100, max: 100, step: 1, centerZero: true },
  { key: 'sharpening', label: 'Sharpening', min: -100, max: 100, step: 1, centerZero: true },
  { key: 'vignette',   label: 'Vignette',   min: 0,    max: 100, step: 1 },
];

export default function ImageAdjustments({ adjustments, onAdjustmentChange, onReset, activePresetId, onApplyPreset }) {
  const isDirty = Object.keys(DEFAULT_ADJUSTMENTS).some(
    k => (adjustments[k] ?? 0) !== (DEFAULT_ADJUSTMENTS[k] ?? 0)
  );

  return (
    <div className={styles.panel}>
      {/* ── Preset strip ────────────────────────────────────────────── */}
      <div className={styles.presetScroll}>
        {SHOOTING_PRESETS.map(preset => (
          <button
            key={preset.id}
            className={`${styles.presetChip} ${activePresetId === preset.id ? styles.activePreset : ''}`}
            onClick={() => onApplyPreset(preset.id)}
            title={preset.description}
            aria-pressed={activePresetId === preset.id}
          >
            <span className={styles.presetIcon}>{preset.icon}</span>
            <span>{preset.label}</span>
          </button>
        ))}
      </div>

      {/* Reset row */}
      {isDirty && (
        <div className={styles.resetRow}>
          <span className={styles.dirtyLabel}>Adjustments applied</span>
          <button className={styles.resetBtn} onClick={onReset} aria-label="Reset all adjustments">
            ↺ Reset
          </button>
        </div>
      )}

      {/* ── Tone ────────────────────────────────────────────────────── */}
      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>Tone</h4>
        {TONE_CONTROLS.map(ctrl => (
          <ControlSlider
            key={ctrl.key}
            label={ctrl.label}
            value={adjustments[ctrl.key] ?? 0}
            min={ctrl.min}
            max={ctrl.max}
            step={ctrl.step}
            centerZero={ctrl.centerZero}
            formatValue={ctrl.formatValue}
            onChange={v => onAdjustmentChange(ctrl.key, v)}
          />
        ))}
      </section>

      <hr className={styles.divider} />

      {/* ── Color ───────────────────────────────────────────────────── */}
      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>Color</h4>
        {COLOR_CONTROLS.map(ctrl => (
          <ControlSlider
            key={ctrl.key}
            label={ctrl.label}
            value={adjustments[ctrl.key] ?? 0}
            min={ctrl.min}
            max={ctrl.max}
            step={ctrl.step}
            centerZero={ctrl.centerZero}
            formatValue={ctrl.formatValue}
            onChange={v => onAdjustmentChange(ctrl.key, v)}
          />
        ))}
      </section>

      <hr className={styles.divider} />

      {/* ── Detail & Effects ────────────────────────────────────────── */}
      <section className={styles.section}>
        <h4 className={styles.sectionTitle}>Detail & Effects</h4>
        {DETAIL_CONTROLS.map(ctrl => (
          <ControlSlider
            key={ctrl.key}
            label={ctrl.label}
            value={adjustments[ctrl.key] ?? 0}
            min={ctrl.min}
            max={ctrl.max}
            step={ctrl.step}
            centerZero={ctrl.centerZero}
            onChange={v => onAdjustmentChange(ctrl.key, v)}
          />
        ))}
      </section>

      <hr className={styles.divider} />

      {/* Info note */}
      <p className={styles.note}>
        <span className={styles.noteIcon}>◉</span>
        Adjustments apply to the live preview and are baked into captures.
        Use <strong>Gallery → Original</strong> to compare before/after.
      </p>
    </div>
  );
}

import ControlSlider from './ControlSlider';
import CapabilityControl from './CapabilityControl';
import styles from './ExposureControls.module.css';
import { formatEV } from '../../utils/formatting';

export default function ExposureControls({ capabilities, deviceSettings, onApplyConstraint }) {
  const ec = capabilities;

  const handleChange = (key) => async (value) => {
    await onApplyConstraint({ advanced: [{ [key]: value }] });
  };

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>Exposure & Focus</h3>

      {/* Exposure Mode */}
      {ec.exposureMode?.supported && (
        <div className={styles.modeRow}>
          <label className={styles.modeLabel}>AE Mode</label>
          <div className={styles.modeButtons}>
            {ec.exposureMode.values.map(mode => (
              <button
                key={mode}
                className={`${styles.modeBtn} ${deviceSettings.exposureMode === mode ? styles.active : ''}`}
                onClick={() => onApplyConstraint({ advanced: [{ exposureMode: mode }] })}
              >
                {mode === 'continuous' ? 'Auto' : mode === 'manual' ? 'Manual' : mode}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Exposure Compensation */}
      <CapabilityControl capKey="exposureCompensation" supported={ec.exposureCompensation?.supported} fallbackLabel="Exposure Comp">
        <ControlSlider
          label="Exposure Comp"
          value={deviceSettings.exposureCompensation ?? ec.exposureCompensation?.min ?? 0}
          min={ec.exposureCompensation?.min ?? -3}
          max={ec.exposureCompensation?.max ?? 3}
          step={ec.exposureCompensation?.step ?? 0.1}
          onChange={handleChange('exposureCompensation')}
          formatValue={formatEV}
          centerZero
        />
      </CapabilityControl>

      {/* ISO */}
      <CapabilityControl capKey="iso" supported={ec.iso?.supported} fallbackLabel="ISO">
        <ControlSlider
          label="ISO"
          value={deviceSettings.iso ?? ec.iso?.min ?? 100}
          min={ec.iso?.min ?? 50}
          max={ec.iso?.max ?? 3200}
          step={ec.iso?.step ?? 50}
          onChange={handleChange('iso')}
          unit=""
          formatValue={v => `ISO ${Math.round(v)}`}
        />
      </CapabilityControl>

      {/* Zoom */}
      <CapabilityControl capKey="zoom" supported={ec.zoom?.supported} fallbackLabel="Zoom">
        <ControlSlider
          label="Zoom"
          value={deviceSettings.zoom ?? ec.zoom?.min ?? 1}
          min={ec.zoom?.min ?? 1}
          max={ec.zoom?.max ?? 4}
          step={ec.zoom?.step ?? 0.1}
          onChange={handleChange('zoom')}
          formatValue={v => `${v.toFixed(1)}×`}
        />
      </CapabilityControl>

      <hr className={styles.divider} />

      {/* Focus Mode */}
      {ec.focusMode?.supported && (
        <div className={styles.modeRow}>
          <label className={styles.modeLabel}>Focus Mode</label>
          <div className={styles.modeButtons}>
            {ec.focusMode.values.map(mode => (
              <button
                key={mode}
                className={`${styles.modeBtn} ${deviceSettings.focusMode === mode ? styles.active : ''}`}
                onClick={() => onApplyConstraint({ advanced: [{ focusMode: mode }] })}
              >
                {mode === 'continuous' ? 'AF-C' : mode === 'single-shot' ? 'AF-S' : mode === 'manual' ? 'MF' : mode}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Focus Distance */}
      <CapabilityControl capKey="focusDistance" supported={ec.focusDistance?.supported} fallbackLabel="Focus Distance">
        <ControlSlider
          label="Focus Distance"
          value={deviceSettings.focusDistance ?? ec.focusDistance?.min ?? 0}
          min={ec.focusDistance?.min ?? 0}
          max={ec.focusDistance?.max ?? 1}
          step={ec.focusDistance?.step ?? 0.01}
          onChange={handleChange('focusDistance')}
          disabled={deviceSettings.focusMode !== 'manual'}
          formatValue={v => v < 0.05 ? 'Macro' : v > 0.9 ? 'Inf' : `${(v * 100).toFixed(0)}%`}
        />
      </CapabilityControl>

      {/* Torch */}
      {ec.torch?.supported && (
        <div className={styles.toggleRow}>
          <label className={styles.toggleLabel}>Torch / LED</label>
          <button
            className={`${styles.toggleBtn} ${deviceSettings.torch ? styles.torchOn : ''}`}
            onClick={() => onApplyConstraint({ advanced: [{ torch: !deviceSettings.torch }] })}
          >
            {deviceSettings.torch ? '🔦 ON' : '🔦 OFF'}
          </button>
        </div>
      )}
    </div>
  );
}

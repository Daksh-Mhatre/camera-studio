import ControlSlider from './ControlSlider';
import CapabilityControl from './CapabilityControl';
import styles from './ExposureControls.module.css';
import wbStyles from './WhiteBalanceControls.module.css';
import { WB_PRESETS } from '../../constants';
import { formatKelvin } from '../../utils/formatting';

export default function WhiteBalanceControls({ capabilities, deviceSettings, onApplyConstraint }) {
  const ec = capabilities;

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>White Balance</h3>

      {/* WB Mode */}
      {ec.whiteBalanceMode?.supported && (
        <div className={styles.modeRow}>
          <label className={styles.modeLabel}>WB Mode</label>
          <div className={styles.modeButtons}>
            {ec.whiteBalanceMode.values.map(mode => (
              <button
                key={mode}
                className={`${styles.modeBtn} ${deviceSettings.whiteBalanceMode === mode ? styles.active : ''}`}
                onClick={() => onApplyConstraint({ advanced: [{ whiteBalanceMode: mode }] })}
              >
                {mode === 'continuous' ? 'Auto' : mode === 'manual' ? 'Manual' : mode}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Color Temperature */}
      <CapabilityControl capKey="colorTemperature" supported={ec.colorTemperature?.supported} fallbackLabel="Color Temp">
        <ControlSlider
          label="Color Temp"
          value={deviceSettings.colorTemperature ?? 5500}
          min={ec.colorTemperature?.min ?? 2850}
          max={ec.colorTemperature?.max ?? 7000}
          step={ec.colorTemperature?.step ?? 50}
          onChange={v => onApplyConstraint({ advanced: [{ colorTemperature: v }] })}
          disabled={deviceSettings.whiteBalanceMode !== 'manual'}
          formatValue={formatKelvin}
        />
      </CapabilityControl>

      {/* Quick WB Presets */}
      <div>
        <label className={styles.modeLabel} style={{ marginBottom: 8, display: 'block' }}>Quick Presets</label>
        <div className={wbStyles.presets}>
          {WB_PRESETS.map(preset => (
            <button
              key={preset.label}
              className={wbStyles.presetBtn}
              onClick={() => {
                const constraints = [{ whiteBalanceMode: preset.value }];
                if (preset.temp) constraints[0].colorTemperature = preset.temp;
                onApplyConstraint({ advanced: constraints });
              }}
              title={preset.temp ? formatKelvin(preset.temp) : 'Auto'}
            >
              <span className={wbStyles.presetIcon} style={{ background: kelvinToHex(preset.temp) }} />
              <span className={wbStyles.presetLabel}>{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      <hr className={styles.divider} />

      {/* Device brightness/contrast/saturation if exposed */}
      <CapabilityControl capKey="brightness" supported={ec.brightness?.supported} fallbackLabel="Brightness">
        <ControlSlider
          label="Brightness"
          value={deviceSettings.brightness ?? (ec.brightness ? (ec.brightness.min + ec.brightness.max) / 2 : 50)}
          min={ec.brightness?.min ?? 0}
          max={ec.brightness?.max ?? 100}
          step={ec.brightness?.step ?? 1}
          onChange={v => onApplyConstraint({ advanced: [{ brightness: v }] })}
        />
      </CapabilityControl>

      <CapabilityControl capKey="contrast" supported={ec.contrast?.supported} fallbackLabel="Contrast">
        <ControlSlider
          label="Contrast"
          value={deviceSettings.contrast ?? (ec.contrast ? (ec.contrast.min + ec.contrast.max) / 2 : 50)}
          min={ec.contrast?.min ?? 0}
          max={ec.contrast?.max ?? 100}
          step={ec.contrast?.step ?? 1}
          onChange={v => onApplyConstraint({ advanced: [{ contrast: v }] })}
        />
      </CapabilityControl>

      <CapabilityControl capKey="saturation" supported={ec.saturation?.supported} fallbackLabel="Saturation">
        <ControlSlider
          label="Saturation"
          value={deviceSettings.saturation ?? (ec.saturation ? (ec.saturation.min + ec.saturation.max) / 2 : 50)}
          min={ec.saturation?.min ?? 0}
          max={ec.saturation?.max ?? 100}
          step={ec.saturation?.step ?? 1}
          onChange={v => onApplyConstraint({ advanced: [{ saturation: v }] })}
        />
      </CapabilityControl>
    </div>
  );
}

/** Rough Kelvin to hex for preview swatch */
function kelvinToHex(temp) {
  if (!temp) return '#aaccff';
  if (temp < 3000) return '#ffb347';
  if (temp < 4000) return '#ffd580';
  if (temp < 5000) return '#fff4cc';
  if (temp < 6000) return '#ffffff';
  if (temp < 7000) return '#cce0ff';
  return '#aaccff';
}

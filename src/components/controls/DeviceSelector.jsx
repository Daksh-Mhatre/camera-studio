import styles from './DeviceSelector.module.css';

export default function DeviceSelector({ cameras, mics, selectedCameraId, selectedMicId, audioEnabled, onCameraChange, onMicChange }) {
  return (
    <div className={styles.container}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="camera-select">Camera</label>
        <div className={styles.selectWrap}>
          <select
            id="camera-select"
            className={styles.select}
            value={selectedCameraId || ''}
            onChange={e => onCameraChange(e.target.value || null)}
          >
            {!cameras.length && <option value="">No cameras detected</option>}
            {cameras.map(cam => (
              <option key={cam.deviceId} value={cam.deviceId}>
                {cam.label || `Camera ${cam.deviceId.slice(0, 6)}…`}
              </option>
            ))}
          </select>
          <span className={styles.arrow}>▾</span>
        </div>
      </div>

      {audioEnabled && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor="mic-select">Microphone</label>
          <div className={styles.selectWrap}>
            <select
              id="mic-select"
              className={styles.select}
              value={selectedMicId || ''}
              onChange={e => onMicChange(e.target.value || null)}
            >
              <option value="">Default microphone</option>
              {mics.map(mic => (
                <option key={mic.deviceId} value={mic.deviceId}>
                  {mic.label || `Mic ${mic.deviceId.slice(0, 6)}…`}
                </option>
              ))}
            </select>
            <span className={styles.arrow}>▾</span>
          </div>
        </div>
      )}
    </div>
  );
}

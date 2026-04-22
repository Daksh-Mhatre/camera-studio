import styles from './StatusBar.module.css';
import { formatResolution, formatFPS } from '../../utils/formatting';

export default function StatusBar({ deviceSettings, permissionState, error, isReady, isRecording }) {
  return (
    <div className={styles.bar} role="status" aria-live="polite">
      <div className={styles.left}>
        {/* Status dot */}
        <span className={`${styles.dot} ${isReady ? styles.dotReady : error ? styles.dotError : styles.dotIdle}`} />
        <span className={styles.statusText}>
          {error ? error :
           permissionState === 'denied' ? 'Camera access denied' :
           permissionState === 'prompt' ? 'Awaiting camera permission…' :
           isReady ? 'Camera ready' : 'Initializing…'}
        </span>
      </div>

      {isReady && deviceSettings && (
        <div className={styles.meta}>
          {deviceSettings.width && deviceSettings.height && (
            <span className={styles.metaItem}>
              {formatResolution(deviceSettings.width, deviceSettings.height)}
            </span>
          )}
          {deviceSettings.frameRate && (
            <span className={styles.metaItem}>{formatFPS(deviceSettings.frameRate)}</span>
          )}
          {deviceSettings.facingMode && (
            <span className={styles.metaItem}>{deviceSettings.facingMode}</span>
          )}
        </div>
      )}

      <div className={styles.shortcuts}>
        <span className={styles.shortcut}><kbd>Space</kbd> Capture</span>
        <span className={styles.shortcut}><kbd>R</kbd> Record</span>
        <span className={styles.shortcut}><kbd>G</kbd> Grid</span>
        <span className={styles.shortcut}><kbd>H</kbd> Histogram</span>
        <span className={styles.shortcut}><kbd>F</kbd> Fullscreen</span>
      </div>
    </div>
  );
}

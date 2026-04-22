import styles from './HUDOverlay.module.css';
import { formatDuration, formatResolution, formatFPS } from '../../utils/formatting';

export default function HUDOverlay({
  isRecording,
  isPaused,
  recordingDuration,
  timerActive,
  timerCount,
  deviceSettings,
  showMetadata,
  showSafeArea,
  activePresetId,
}) {
  return (
    <div className={styles.hud} aria-hidden="true">
      {/* Recording indicator */}
      {isRecording && (
        <div className={`${styles.recIndicator} ${isPaused ? styles.paused : ''}`}>
          <span className={styles.recDot} />
          <span className={styles.recLabel}>{isPaused ? 'PAUSED' : 'REC'}</span>
          <span className={styles.recTime}>{formatDuration(recordingDuration)}</span>
        </div>
      )}

      {/* Countdown timer */}
      {timerActive && timerCount > 0 && (
        <div className={styles.timerCountdown}>
          <span className={styles.timerNumber}>{timerCount}</span>
        </div>
      )}

      {/* Safe area frame */}
      {showSafeArea && <SafeAreaFrame />}

      {/* Metadata panel */}
      {showMetadata && deviceSettings && (
        <MetadataPanel settings={deviceSettings} presetId={activePresetId} />
      )}
    </div>
  );
}

function SafeAreaFrame() {
  return (
    <div className={styles.safeArea}>
      <svg className={styles.safeAreaSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
        <rect x="5" y="7" width="90" height="86" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.3" strokeDasharray="2 1" />
      </svg>
    </div>
  );
}

function MetadataPanel({ settings, presetId }) {
  const items = [
    settings.width && settings.height && { label: 'RES', value: formatResolution(settings.width, settings.height) },
    settings.frameRate && { label: 'FPS', value: formatFPS(settings.frameRate) },
    settings.exposureMode && { label: 'AE', value: settings.exposureMode === 'manual' ? 'M' : 'A' },
    settings.focusMode && { label: 'AF', value: settings.focusMode === 'manual' ? 'MF' : 'AF' },
    presetId && { label: 'PRESET', value: presetId.toUpperCase() },
  ].filter(Boolean);

  if (!items.length) return null;

  return (
    <div className={styles.metadata}>
      {items.map(item => (
        <div key={item.label} className={styles.metaItem}>
          <span className={styles.metaLabel}>{item.label}</span>
          <span className={styles.metaValue}>{item.value}</span>
        </div>
      ))}
    </div>
  );
}

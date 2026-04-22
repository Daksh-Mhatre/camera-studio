import styles from './QuickBar.module.css';
import { GRID_MODES } from '../../constants';

const GRID_LABELS = {
  [GRID_MODES.NONE]: 'Grid Off',
  [GRID_MODES.THIRDS]: 'Thirds',
  [GRID_MODES.SQUARE]: 'Square',
  [GRID_MODES.CENTER]: 'Center',
  [GRID_MODES.GOLDEN]: 'Golden',
};

export default function QuickBar({
  onCapture,
  onRecord,
  isRecording,
  isCapturing,
  mirror,
  onMirrorToggle,
  gridMode,
  onGridCycle,
  timerDuration,
}) {
  return (
    <div className={styles.bar} aria-label="Quick actions">
      {/* Mirror */}
      <QuickBtn
        label="Mirror"
        icon={mirror ? '↔' : '↔'}
        active={mirror}
        onClick={onMirrorToggle}
        aria="Toggle mirror"
      />

      {/* Grid */}
      <QuickBtn
        label={GRID_LABELS[gridMode]}
        icon="⊞"
        active={gridMode !== GRID_MODES.NONE}
        onClick={onGridCycle}
        aria="Cycle grid overlay (G)"
      />

      {/* Main capture button */}
      <button
        className={`${styles.captureBtn} ${isCapturing ? styles.capturing : ''}`}
        onClick={onCapture}
        disabled={isCapturing}
        aria-label={`Capture photo${timerDuration > 0 ? ` (${timerDuration}s timer)` : ' (Space)'}`}
      >
        <span className={styles.captureOuter}>
          <span className={styles.captureInner} />
        </span>
        {timerDuration > 0 && (
          <span className={styles.timerBadge}>{timerDuration}s</span>
        )}
      </button>

      {/* Record */}
      <QuickBtn
        label={isRecording ? 'Stop' : 'Record'}
        icon={isRecording ? '⏹' : '⏺'}
        active={isRecording}
        danger={isRecording}
        onClick={onRecord}
        aria={`${isRecording ? 'Stop' : 'Start'} recording (R)`}
      />

      {/* Spacer to balance mirror */}
      <div className={styles.spacer} />
    </div>
  );
}

function QuickBtn({ label, icon, active, danger, onClick, aria }) {
  return (
    <button
      className={`${styles.quickBtn} ${active ? styles.active : ''} ${danger ? styles.danger : ''}`}
      onClick={onClick}
      aria-label={aria}
      aria-pressed={active}
    >
      <span className={styles.icon}>{icon}</span>
      <span className={styles.label}>{label}</span>
    </button>
  );
}

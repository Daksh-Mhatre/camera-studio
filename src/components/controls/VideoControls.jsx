import styles from './VideoControls.module.css';
import { VIDEO_BITRATES } from '../../constants';
import { formatDuration } from '../../utils/formatting';

export default function VideoControls({
  isRecording,
  isPaused,
  duration,
  canPause,
  onStart,
  onStop,
  onPause,
  onResume,
  videoBitrate,
  onBitrateChange,
  audioEnabled,
  onAudioToggle,
  audioMuted,
  onMuteToggle,
}) {
  return (
    <div className={styles.panel}>
      {/* Record controls */}
      <div className={styles.recordRow}>
        {!isRecording ? (
          <button className={styles.recordBtn} onClick={onStart} aria-label="Start recording (R)">
            <span className={styles.recordDot} />
            <span className={styles.recordLabel}>REC</span>
          </button>
        ) : (
          <div className={styles.activeControls}>
            <div className={styles.timer}>
              <span className={styles.timerDot} />
              <span className={styles.timerText}>{formatDuration(duration)}</span>
            </div>
            {canPause && (
              <button
                className={styles.pauseBtn}
                onClick={isPaused ? onResume : onPause}
                aria-label={isPaused ? 'Resume' : 'Pause'}
              >
                {isPaused ? '▶' : '⏸'}
              </button>
            )}
            <button className={styles.stopBtn} onClick={onStop} aria-label="Stop recording">
              <span className={styles.stopSquare} />
            </button>
          </div>
        )}
      </div>

      <hr className={styles.divider} />

      {/* Bitrate */}
      <div className={styles.optionCol}>
        <label className={styles.optLabel} htmlFor="bitrate-select">Quality / Bitrate</label>
        <div className={styles.selectWrap}>
          <select
            id="bitrate-select"
            className={styles.select}
            value={videoBitrate}
            onChange={e => onBitrateChange(Number(e.target.value))}
            disabled={isRecording}
          >
            {VIDEO_BITRATES.map(b => (
              <option key={b.bitsPerSecond} value={b.bitsPerSecond}>{b.label}</option>
            ))}
          </select>
          <span className={styles.arrow}>▾</span>
        </div>
      </div>

      {/* Audio */}
      <div className={styles.optionRow}>
        <span className={styles.optLabel}>Record Audio</span>
        <button
          className={`${styles.toggleBtn} ${audioEnabled ? styles.toggleOn : ''}`}
          onClick={onAudioToggle}
          role="switch"
          aria-checked={audioEnabled}
          disabled={isRecording}
        >
          <span className={styles.toggleThumb} />
        </button>
      </div>

      {audioEnabled && (
        <div className={styles.optionRow}>
          <span className={styles.optLabel}>Mute Monitor</span>
          <button
            className={`${styles.toggleBtn} ${audioMuted ? styles.toggleOn : ''}`}
            onClick={onMuteToggle}
            role="switch"
            aria-checked={audioMuted}
          >
            <span className={styles.toggleThumb} />
          </button>
        </div>
      )}

      {isRecording && (
        <div className={styles.recordingNote}>
          Format: WebM · Browser-native recording
        </div>
      )}
    </div>
  );
}

import styles from './ControlSidebar.module.css';
import DeviceSelector from '../controls/DeviceSelector';
import ResolutionSelector from '../controls/ResolutionSelector';
import ExposureControls from '../controls/ExposureControls';
import WhiteBalanceControls from '../controls/WhiteBalanceControls';
import CaptureControls from '../controls/CaptureControls';
import VideoControls from '../controls/VideoControls';
import ImageAdjustments from '../controls/ImageAdjustments';
import Gallery from '../gallery/Gallery';

export default function ControlSidebar({
  activePanel,
  // Device
  cameras, mics, selectedCameraId, selectedMicId, audioEnabled,
  onCameraChange, onMicChange,
  // Resolution/FPS
  targetWidth, targetHeight, targetFrameRate,
  onResolutionChange, onFrameRateChange,
  // Capabilities
  capabilities, deviceSettings, onApplyConstraint,
  // Photo capture
  onCapture, onBurst, isCapturing,
  timerDuration, onTimerChange, timerActive, timerCount,
  mirror, onMirrorToggle,
  imageFormat, imageQuality, imageExt, onFormatChange,
  // Video
  isRecording, isPaused, recordingDuration, canPause,
  onStartRecording, onStopRecording, onPauseRecording, onResumeRecording,
  videoBitrate, onBitrateChange, audioMuted, onMuteToggle, onAudioToggle,
  // Adjustments
  adjustments, onAdjustmentChange, onResetAdjustments,
  activePresetId, onApplyPreset,
  // Gallery
  captures, onDeleteCapture, onDownloadCapture,
}) {
  return (
    <aside className={styles.sidebar} aria-label="Camera controls">
      <div className={styles.scroll}>

        {/* ── Camera panel ────────────────────────────────────────────── */}
        {activePanel === 'camera' && (
          <div className={styles.panelContent}>
            <Section title="Device">
              <DeviceSelector
                cameras={cameras} mics={mics}
                selectedCameraId={selectedCameraId} selectedMicId={selectedMicId}
                audioEnabled={audioEnabled}
                onCameraChange={onCameraChange} onMicChange={onMicChange}
              />
            </Section>

            <Section title="Resolution & Frame Rate">
              <ResolutionSelector
                targetWidth={targetWidth} targetHeight={targetHeight}
                targetFrameRate={targetFrameRate}
                onResolutionChange={onResolutionChange}
                onFrameRateChange={onFrameRateChange}
              />
            </Section>

            <Divider />

            <ExposureControls
              capabilities={capabilities}
              deviceSettings={deviceSettings}
              onApplyConstraint={onApplyConstraint}
            />

            <Divider />

            <WhiteBalanceControls
              capabilities={capabilities}
              deviceSettings={deviceSettings}
              onApplyConstraint={onApplyConstraint}
            />

            <Divider />

            <CaptureControls
              onCapture={onCapture} onBurst={onBurst} isCapturing={isCapturing}
              timerDuration={timerDuration} onTimerChange={onTimerChange}
              timerActive={timerActive} timerCount={timerCount}
              mirror={mirror} onMirrorToggle={onMirrorToggle}
              imageFormat={imageFormat} imageQuality={imageQuality}
              imageExt={imageExt} onFormatChange={onFormatChange}
            />
          </div>
        )}

        {/* ── Video panel ──────────────────────────────────────────────── */}
        {activePanel === 'video' && (
          <div className={styles.panelContent}>
            <Section title="Device">
              <DeviceSelector
                cameras={cameras} mics={mics}
                selectedCameraId={selectedCameraId} selectedMicId={selectedMicId}
                audioEnabled={audioEnabled}
                onCameraChange={onCameraChange} onMicChange={onMicChange}
              />
            </Section>
            <Divider />
            <VideoControls
              isRecording={isRecording} isPaused={isPaused}
              duration={recordingDuration} canPause={canPause}
              onStart={onStartRecording} onStop={onStopRecording}
              onPause={onPauseRecording} onResume={onResumeRecording}
              videoBitrate={videoBitrate} onBitrateChange={onBitrateChange}
              audioEnabled={audioEnabled} onAudioToggle={onAudioToggle}
              audioMuted={audioMuted} onMuteToggle={onMuteToggle}
            />
          </div>
        )}

        {/* ── Edit / Adjustments panel ─────────────────────────────────── */}
        {activePanel === 'adjustments' && (
          <div className={styles.panelContent}>
            <ImageAdjustments
              adjustments={adjustments}
              onAdjustmentChange={onAdjustmentChange}
              onReset={onResetAdjustments}
              activePresetId={activePresetId}
              onApplyPreset={onApplyPreset}
            />
          </div>
        )}

        {/* ── Gallery panel ────────────────────────────────────────────── */}
        {activePanel === 'gallery' && (
          <div className={styles.panelContent}>
            {captures.length > 0 && (
              <div className={styles.galleryHeader}>
                <span className={styles.galleryCount}>{captures.length} item{captures.length !== 1 ? 's' : ''}</span>
              </div>
            )}
            <Gallery
              captures={captures}
              onDelete={onDeleteCapture}
              onDownload={onDownloadCapture}
            />
          </div>
        )}

      </div>
    </aside>
  );
}

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      {children}
    </section>
  );
}

function Divider() {
  return <hr className={styles.divider} />;
}

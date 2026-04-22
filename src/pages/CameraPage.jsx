import { useRef, useCallback, useEffect, useState } from 'react';
import { useCameraStore } from '../store/cameraStore';
import { useCameraDevices } from '../hooks/useCameraDevices';
import { useCameraStream } from '../hooks/useCameraStream';
import { usePhotoCapture } from '../hooks/usePhotoCapture';
import { useRecorder } from '../hooks/useRecorder';
import { useHistogram } from '../hooks/useHistogram';
import { useShortcuts } from '../hooks/useShortcuts';
import { useOrientation } from '../hooks/useOrientation';
import { useDragImport } from '../hooks/useDragImport';

import CameraPreview from '../components/camera/CameraPreview';
import GridOverlay from '../components/overlays/GridOverlay';
import HistogramOverlay from '../components/overlays/HistogramOverlay';
import LevelIndicator from '../components/overlays/LevelIndicator';
import FocusPoint from '../components/overlays/FocusPoint';
import HUDOverlay from '../components/overlays/HUDOverlay';
import QuickBar from '../components/overlays/QuickBar';
import DragOverlay from '../components/overlays/DragOverlay';
import Header from '../components/layout/Header';
import ControlSidebar from '../components/layout/ControlSidebar';
import StatusBar from '../components/layout/StatusBar';
import { ToastContainer, useToast } from '../components/layout/Toast';

import { GRID_MODES, SHORTCUTS } from '../constants';
import { getCaptures, saveCapture } from '../services/storageService';
import styles from './CameraPage.module.css';

const GRID_CYCLE = [GRID_MODES.NONE, GRID_MODES.THIRDS, GRID_MODES.SQUARE, GRID_MODES.CENTER, GRID_MODES.GOLDEN];

export default function CameraPage() {
  const store = useCameraStore();
  const videoRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const [timerActive, setTimerActive] = useState(false);
  const [timerCount, setTimerCount] = useState(0);
  const { toasts, show: showToast } = useToast();

  // Load persisted captures on mount
  useEffect(() => {
    getCaptures().then(caps => { if (caps.length) store.set({ captures: caps }); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Devices ──────────────────────────────────────────────────────────────
  const { cameras, mics } = useCameraDevices();

  // ── Stream ────────────────────────────────────────────────────────────────
  const {
    stream, capabilities, deviceSettings,
    permissionState, error, isReady,
    applyConstraint, restart,
  } = useCameraStream({
    deviceId: store.selectedCameraId,
    width: store.targetWidth,
    height: store.targetHeight,
    frameRate: store.targetFrameRate,
    facingMode: store.facingMode,
    enabled: true,
  });

  // ── Photo capture ─────────────────────────────────────────────────────────
  const { capturePhoto, startBurst, isCapturing } = usePhotoCapture({
    stream,
    adjustments: store.adjustments,
    imageFormat: store.imageFormat,
    imageQuality: store.imageQuality,
    imageExt: store.imageExt,
    mirror: store.mirrorPreview,
  });

  // ── Video recording ───────────────────────────────────────────────────────
  const handleVideoCapture = useCallback((capture) => {
    store.addCapture(capture);
    showToast('Video saved to gallery', 'success');
  }, [store, showToast]);

  const recorder = useRecorder({
    stream,
    micId: store.selectedMicId,
    audioEnabled: store.audioEnabled,
    videoBitrate: store.videoBitrate,
    onCapture: handleVideoCapture,
  });

  // ── Histogram ────────────────────────────────────────────────────────────
  const { histogram, bins } = useHistogram({ videoRef, enabled: store.showHistogram && isReady });

  // ── Device orientation ────────────────────────────────────────────────────
  const { gamma, supported: orientationSupported } = useOrientation(store.showLevelIndicator);

  // ── Drag-and-drop import ──────────────────────────────────────────────────
  const handleFilesDropped = useCallback(async (files) => {
    for (const file of files) {
      try {
        const isVideo = file.type.startsWith('video/');
        // Generate a thumbnail for images
        let thumbnail = null;
        let width = null, height = null;
        if (!isVideo) {
          const url = URL.createObjectURL(file);
          const img = await loadImage(url);
          width = img.naturalWidth;
          height = img.naturalHeight;
          const canvas = document.createElement('canvas');
          const ratio = Math.min(240 / width, 240 / height);
          canvas.width = width * ratio;
          canvas.height = height * ratio;
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          thumbnail = canvas.toDataURL('image/jpeg', 0.75);
          URL.revokeObjectURL(url);
        }
        const capture = await saveCapture({
          blob: file,
          type: isVideo ? 'video' : 'photo',
          mimeType: file.type,
          thumbnail,
          width,
          height,
          adjustments: null,
        });
        store.addCapture(capture);
        showToast(`Imported ${file.name}`, 'success');
      } catch {
        showToast(`Failed to import ${file.name}`, 'error');
      }
    }
    // Switch to gallery to see the import
    store.set({ activePanel: 'gallery' });
  }, [store, showToast]);

  const { isDragging, dragProps } = useDragImport({ onFilesDropped: handleFilesDropped });

  // ── Flash feedback ────────────────────────────────────────────────────────
  const flashEffect = useCallback(() => {
    const el = document.getElementById('capture-flash');
    if (!el) return;
    el.style.opacity = '0.75';
    el.style.transition = '';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.transition = 'opacity 0.35s ease';
      el.style.opacity = '0';
    }));
  }, []);

  // ── Core capture ──────────────────────────────────────────────────────────
  const performCapture = useCallback(async () => {
    const result = await capturePhoto(videoRef.current);
    if (result) {
      store.addCapture(result);
      flashEffect();
      showToast('Photo captured', 'success');
    } else {
      showToast('Capture failed — is the camera ready?', 'error');
    }
  }, [capturePhoto, store, flashEffect, showToast]);

  // ── Timed capture ─────────────────────────────────────────────────────────
  const doCapture = useCallback(() => {
    if (timerActive || isCapturing) return;
    if (store.timerDuration > 0) {
      let count = store.timerDuration;
      setTimerActive(true);
      setTimerCount(count);
      timerIntervalRef.current = setInterval(() => {
        count -= 1;
        setTimerCount(count);
        if (count <= 0) {
          clearInterval(timerIntervalRef.current);
          setTimerActive(false);
          performCapture();
        }
      }, 1000);
    } else {
      performCapture();
    }
  }, [timerActive, isCapturing, store.timerDuration, performCapture]);

  const cancelTimer = useCallback(() => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setTimerActive(false);
    setTimerCount(0);
  }, []);

  // ── Burst ─────────────────────────────────────────────────────────────────
  const doBurst = useCallback(async () => {
    if (isCapturing || timerActive) return;
    const results = await startBurst(videoRef.current, 5, 200);
    if (results?.length) {
      results.forEach(r => store.addCapture(r));
      showToast(`Burst: ${results.length} photos saved`, 'success');
    } else {
      showToast('Burst capture failed', 'error');
    }
  }, [isCapturing, timerActive, startBurst, store, showToast]);

  // ── Tap to focus ──────────────────────────────────────────────────────────
  const handleFocusAt = useCallback(async ({ x, y }) => {
    if (!capabilities?.focusMode?.supported) return;
    await applyConstraint({ advanced: [{ focusMode: 'single-shot', pointOfInterest: { x, y } }] });
  }, [capabilities, applyConstraint]);

  // ── Grid ──────────────────────────────────────────────────────────────────
  const cycleGrid = useCallback(() => {
    const idx = GRID_CYCLE.indexOf(store.gridMode);
    store.set({ gridMode: GRID_CYCLE[(idx + 1) % GRID_CYCLE.length] });
  }, [store]);

  // ── Fullscreen ────────────────────────────────────────────────────────────
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }, []);

  useEffect(() => {
    const h = () => store.set({ fullscreen: !!document.fullscreenElement });
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, [store]);

  // ── Record toggle ─────────────────────────────────────────────────────────
  const handleRecordToggle = useCallback(() => {
    if (recorder.isRecording) recorder.stopRecording();
    else recorder.startRecording();
  }, [recorder]);

  // ── Format change ─────────────────────────────────────────────────────────
  const handleFormatChange = useCallback((fmt) => {
    store.set({ imageFormat: fmt.value, imageQuality: fmt.quality, imageExt: fmt.ext });
  }, [store]);

  // ── Keyboard shortcuts ────────────────────────────────────────────────────
  useShortcuts({
    [SHORTCUTS.CAPTURE]:    doCapture,
    [SHORTCUTS.RECORD]:     handleRecordToggle,
    [SHORTCUTS.FULLSCREEN]: toggleFullscreen,
    [SHORTCUTS.GRID_CYCLE]: cycleGrid,
    [SHORTCUTS.HISTOGRAM]:  () => store.set({ showHistogram: !store.showHistogram }),
    [SHORTCUTS.MIRROR]:     () => store.set({ mirrorPreview: !store.mirrorPreview }),
    'Escape': cancelTimer,
  });

  return (
    <div className={styles.page}>
      <Header
        activePanel={store.activePanel}
        onPanelChange={panel => store.set({ activePanel: panel })}
        gridMode={store.gridMode}
        onGridCycle={cycleGrid}
        showHistogram={store.showHistogram}
        onHistogramToggle={() => store.set({ showHistogram: !store.showHistogram })}
        showLevelIndicator={store.showLevelIndicator}
        onLevelToggle={() => store.set({ showLevelIndicator: !store.showLevelIndicator })}
        showMetadata={store.showMetadata}
        onMetadataToggle={() => store.set({ showMetadata: !store.showMetadata })}
        onFullscreen={toggleFullscreen}
        isFullscreen={store.fullscreen}
        captureCount={store.captures.length}
      />

      <div className={styles.main}>
        {/* ── Viewport ─────────────────────────────────────────────────── */}
        <div className={styles.viewport} {...dragProps}>
          {/* Capture flash */}
          <div id="capture-flash" className={styles.flash} />

          {/* Error / permission state */}
          {(error || permissionState === 'denied') && (
            <div className={styles.errorState}>
              <span className={styles.errorIcon}>◎</span>
              <p className={styles.errorTitle}>Camera Unavailable</p>
              <p className={styles.errorMsg}>
                {error || 'Camera permission was denied. Allow access in your browser settings, then reload.'}
              </p>
              {permissionState !== 'denied' && (
                <button className={styles.retryBtn} onClick={restart}>↺ Retry</button>
              )}
              <p className={styles.importHint}>
                You can still drag &amp; drop images here to edit them.
              </p>
            </div>
          )}

          {/* Loading */}
          {!isReady && !error && permissionState !== 'denied' && (
            <div className={styles.loadingState}>
              <span className={styles.spinner} />
              <p>Starting camera…</p>
            </div>
          )}

          {/* Live video */}
          <CameraPreview
            ref={videoRef}
            stream={stream}
            mirror={store.mirrorPreview}
            adjustments={store.adjustments}
            isReady={isReady}
          />

          {/* Overlays */}
          {isReady && (
            <>
              <GridOverlay mode={store.gridMode} />
              <FocusPoint onFocusAt={handleFocusAt} enabled={capabilities?.focusMode?.supported} />
              <HUDOverlay
                isRecording={recorder.isRecording}
                isPaused={recorder.isPaused}
                recordingDuration={recorder.duration}
                timerActive={timerActive}
                timerCount={timerCount}
                deviceSettings={deviceSettings}
                showMetadata={store.showMetadata}
                showSafeArea={store.showSafeArea}
                activePresetId={store.activePresetId}
              />
              {store.showHistogram && histogram && (
                <HistogramOverlay histogram={histogram} bins={bins} />
              )}
              {store.showLevelIndicator && (
                <LevelIndicator gamma={gamma} supported={orientationSupported} />
              )}
              <QuickBar
                onCapture={doCapture}
                onRecord={handleRecordToggle}
                isRecording={recorder.isRecording}
                isCapturing={isCapturing}
                mirror={store.mirrorPreview}
                onMirrorToggle={() => store.set({ mirrorPreview: !store.mirrorPreview })}
                gridMode={store.gridMode}
                onGridCycle={cycleGrid}
                timerDuration={store.timerDuration}
              />
            </>
          )}

          {/* Drag-and-drop overlay (always active on viewport) */}
          <DragOverlay visible={isDragging} />
          <ToastContainer toasts={toasts} />
        </div>

        {/* ── Controls sidebar ─────────────────────────────────────────── */}
        <ControlSidebar
          activePanel={store.activePanel}
          cameras={cameras} mics={mics}
          selectedCameraId={store.selectedCameraId}
          selectedMicId={store.selectedMicId}
          audioEnabled={store.audioEnabled}
          onCameraChange={id => store.set({ selectedCameraId: id })}
          onMicChange={id => store.set({ selectedMicId: id })}
          targetWidth={store.targetWidth}
          targetHeight={store.targetHeight}
          targetFrameRate={store.targetFrameRate}
          onResolutionChange={(w, h) => store.set({ targetWidth: w, targetHeight: h })}
          onFrameRateChange={fps => store.set({ targetFrameRate: fps })}
          capabilities={capabilities}
          deviceSettings={deviceSettings}
          onApplyConstraint={applyConstraint}
          onCapture={doCapture}
          onBurst={doBurst}
          isCapturing={isCapturing}
          timerDuration={store.timerDuration}
          onTimerChange={t => store.set({ timerDuration: t })}
          timerActive={timerActive}
          timerCount={timerCount}
          mirror={store.mirrorPreview}
          onMirrorToggle={() => store.set({ mirrorPreview: !store.mirrorPreview })}
          imageFormat={store.imageFormat}
          imageQuality={store.imageQuality}
          imageExt={store.imageExt}
          onFormatChange={handleFormatChange}
          isRecording={recorder.isRecording}
          isPaused={recorder.isPaused}
          recordingDuration={recorder.duration}
          canPause={recorder.canPause}
          onStartRecording={recorder.startRecording}
          onStopRecording={recorder.stopRecording}
          onPauseRecording={recorder.pauseRecording}
          onResumeRecording={recorder.resumeRecording}
          videoBitrate={store.videoBitrate}
          onBitrateChange={v => store.set({ videoBitrate: v })}
          audioMuted={store.audioMuted}
          onMuteToggle={() => store.set({ audioMuted: !store.audioMuted })}
          onAudioToggle={() => store.set({ audioEnabled: !store.audioEnabled })}
          adjustments={store.adjustments}
          onAdjustmentChange={store.setAdjustment}
          onResetAdjustments={store.resetAdjustments}
          activePresetId={store.activePresetId}
          onApplyPreset={store.applyPreset}
          captures={store.captures}
          onDeleteCapture={id => store.removeCapture(id)}
          onDownloadCapture={() => {}}
        />
      </div>

      <StatusBar
        deviceSettings={deviceSettings}
        permissionState={permissionState}
        error={error}
        isReady={isReady}
        isRecording={recorder.isRecording}
      />
    </div>
  );
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

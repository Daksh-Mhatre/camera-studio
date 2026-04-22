import { useEffect, useRef, forwardRef } from 'react';
import { buildPreviewFilters } from '../../utils/imageProcessing';
import styles from './CameraPreview.module.css';

const CameraPreview = forwardRef(function CameraPreview(
  { stream, mirror, adjustments, isReady },
  ref
) {
  const internalRef = useRef(null);
  const videoRef = ref || internalRef;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (stream) {
      video.srcObject = stream;
      video.play().catch(() => {});
    } else {
      video.srcObject = null;
    }
  }, [stream, videoRef]);

  const filterStr = buildPreviewFilters(adjustments || {});

  return (
    <video
      ref={videoRef}
      className={`${styles.video} ${mirror ? styles.mirror : ''} ${isReady ? styles.ready : ''}`}
      style={{ filter: filterStr !== 'none' ? filterStr : undefined }}
      autoPlay
      playsInline
      muted
      aria-label="Camera preview"
    />
  );
});

export default CameraPreview;

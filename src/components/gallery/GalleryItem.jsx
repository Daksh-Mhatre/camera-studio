import { useState, useEffect, useRef } from 'react';
import styles from './GalleryItem.module.css';
import { formatTimestamp } from '../../utils/formatting';
import { createObjectURL, downloadBlob, generateFilename } from '../../services/storageService';
import { applyAdjustmentsToCanvas } from '../../utils/imageProcessing';
import { DEFAULT_ADJUSTMENTS } from '../../constants';

export default function GalleryItem({ item, expanded, onDelete, onDownload, onClose }) {
  const [objectUrl, setObjectUrl] = useState(null);
  const [showOriginal, setShowOriginal] = useState(false);
  const [originalUrl, setOriginalUrl] = useState(null);
  const canvasRef = useRef(null);

  // Create object URL for the raw blob
  useEffect(() => {
    if (!item?.blob) return;
    const url = createObjectURL(item.blob);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [item?.blob]);

  // Build "before" preview from raw blob (no adjustments applied)
  useEffect(() => {
    if (!showOriginal || !item?.adjustments || !item?.blob || item.type !== 'photo') return;
    if (originalUrl) return; // already computed

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      // Re-render with zero adjustments to show "before"
      const neutral = { ...DEFAULT_ADJUSTMENTS };
      applyAdjustmentsToCanvas(img, canvas, neutral);
      setOriginalUrl(canvas.toDataURL('image/jpeg', 0.92));
    };
    // Use the stored blob URL to load
    img.src = objectUrl;
  }, [showOriginal, item, objectUrl, originalUrl]);

  if (!item) return null;

  const ext = item.mimeType?.includes('mp4') ? 'mp4'
    : item.mimeType?.includes('png') ? 'png'
    : item.mimeType?.includes('webp') ? 'webp'
    : item.type === 'video' ? 'webm' : 'jpg';

  const filename = generateFilename(item.type === 'video' ? 'video' : 'photo', ext);
  const hasAdjustments = item.adjustments &&
    Object.keys(DEFAULT_ADJUSTMENTS).some(k => (item.adjustments[k] ?? 0) !== 0);

  const handleDownload = () => {
    if (item.blob) downloadBlob(item.blob, filename);
    onDownload?.();
  };

  const displayUrl = showOriginal && originalUrl ? originalUrl : objectUrl;

  return (
    <div className={`${styles.item} ${expanded ? styles.expanded : ''}`}>
      {expanded && (
        <div className={styles.header}>
          <div className={styles.meta}>
            <span className={`${styles.typeBadge} ${item.type === 'video' ? styles.videoBadge : styles.photoBadge}`}>
              {item.type === 'video' ? '⏺ Video' : '◉ Photo'}
            </span>
            <span className={styles.date}>{formatTimestamp(item.createdAt)}</span>
            {item.width && item.height && (
              <span className={styles.res}>{item.width} × {item.height}</span>
            )}
          </div>

          <div className={styles.actions}>
            {/* Before/After toggle — only for photos with adjustments */}
            {item.type === 'photo' && hasAdjustments && (
              <button
                className={`${styles.beforeAfterBtn} ${showOriginal ? styles.showingOriginal : ''}`}
                onClick={() => setShowOriginal(v => !v)}
                title={showOriginal ? 'Show edited version' : 'Show original (before edits)'}
              >
                {showOriginal ? '← Edited' : 'Original →'}
              </button>
            )}

            <button className={styles.downloadBtn} onClick={handleDownload}>
              ↓ Save
            </button>
            <button className={styles.deleteBtn} onClick={onDelete} title="Delete">✕</button>
            <button className={styles.closeBtn} onClick={onClose}>Close</button>
          </div>
        </div>
      )}

      <div className={styles.preview}>
        {item.type === 'photo' && displayUrl && (
          <img src={displayUrl} alt="Captured photo" className={styles.img} />
        )}
        {item.type === 'video' && objectUrl && (
          <video src={objectUrl} controls className={styles.video} />
        )}
        {!displayUrl && !objectUrl && (
          <div className={styles.loading}>
            <span className={styles.loadingSpinner} />
          </div>
        )}

        {/* Before/after label overlay */}
        {expanded && item.type === 'photo' && hasAdjustments && (
          <div className={styles.compareLabel}>
            {showOriginal ? 'ORIGINAL' : 'EDITED'}
          </div>
        )}
      </div>
    </div>
  );
}

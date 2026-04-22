import { useState } from 'react';
import styles from './Gallery.module.css';
import { deleteCapture } from '../../services/storageService';
import { formatTimestamp } from '../../utils/formatting';
import GalleryItem from './GalleryItem';

export default function Gallery({ captures, onDelete, onDownload }) {
  const [selected, setSelected] = useState(null);

  const handleDelete = async (id) => {
    await deleteCapture(id);
    onDelete(id);
    if (selected?.id === id) setSelected(null);
  };

  if (!captures.length) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon}>◎</span>
        <p className={styles.emptyTitle}>No captures yet</p>
        <p className={styles.emptyHint}>Photos and videos appear here after you capture them</p>
      </div>
    );
  }

  return (
    <div className={styles.gallery}>
      {selected && (
        <div className={styles.lightbox} onClick={() => setSelected(null)}>
          <div className={styles.lightboxInner} onClick={e => e.stopPropagation()}>
            <GalleryItem
              item={selected}
              expanded
              onDelete={() => handleDelete(selected.id)}
              onDownload={() => onDownload?.(selected)}
              onClose={() => setSelected(null)}
            />
          </div>
        </div>
      )}

      <div className={styles.grid}>
        {captures.map(item => (
          <button
            key={item.id}
            className={styles.thumb}
            onClick={() => setSelected(item)}
            aria-label={`${item.type === 'video' ? 'Video' : 'Photo'} from ${formatTimestamp(item.createdAt)}`}
          >
            {item.type === 'photo' && item.thumbnail ? (
              <img src={item.thumbnail} alt="" className={styles.thumbImg} />
            ) : item.type === 'video' ? (
              <div className={styles.videoThumb}>
                <span className={styles.videoIcon}>▶</span>
              </div>
            ) : (
              <div className={styles.noThumb}>◎</div>
            )}
            <span className={`${styles.typeBadge} ${item.type === 'video' ? styles.videoBadge : ''}`}>
              {item.type === 'video' ? '⏺' : '📷'}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

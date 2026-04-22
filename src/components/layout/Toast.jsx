import { useState, useCallback, useRef } from 'react';
import styles from './Toast.module.css';

/** Hook to fire toast messages */
export function useToast() {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const show = useCallback((message, type = 'success', duration = 2200) => {
    const id = ++idRef.current;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  return { toasts, show };
}

/** Toast container — place inside viewport */
export function ToastContainer({ toasts }) {
  if (!toasts.length) return null;
  return (
    <div className={styles.container} aria-live="assertive" aria-atomic="true">
      {toasts.map(t => (
        <div key={t.id} className={`${styles.toast} ${styles[t.type]}`}>
          <span className={styles.icon}>
            {t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'}
          </span>
          <span className={styles.message}>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

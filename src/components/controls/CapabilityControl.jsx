import styles from './CapabilityControl.module.css';
import { FEATURE_EXPLANATIONS } from '../../utils/capabilities';

export default function CapabilityControl({ capKey, supported, children, fallbackLabel }) {
  const explanation = FEATURE_EXPLANATIONS[capKey] || 'Not supported on this device/browser';

  if (!supported) {
    return (
      <div className={styles.unsupported} title={explanation}>
        <div className={styles.header}>
          <span className={styles.label}>{fallbackLabel || capKey}</span>
          <span className={styles.badge}>Unavailable</span>
        </div>
        <div className={styles.hint}>{explanation}</div>
      </div>
    );
  }

  return <>{children}</>;
}

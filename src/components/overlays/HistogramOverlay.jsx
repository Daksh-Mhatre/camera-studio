import { useEffect, useRef } from 'react';
import styles from './HistogramOverlay.module.css';

export default function HistogramOverlay({ histogram, bins }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!histogram || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Find peak for normalization
    let peak = 0;
    for (let i = 0; i < bins; i++) if (histogram[i] > peak) peak = histogram[i];
    if (peak === 0) return;

    const barW = w / bins;

    for (let i = 0; i < bins; i++) {
      const normalized = histogram[i] / peak;
      const barH = normalized * h;
      const x = i * barW;
      const brightness = Math.floor((i / bins) * 220 + 20);

      // Gradient from dark to bright
      ctx.fillStyle = `rgba(${brightness}, ${brightness}, ${brightness}, 0.85)`;
      ctx.fillRect(x, h - barH, barW + 0.5, barH);
    }

    // Subtle red line at overexposure zone
    ctx.strokeStyle = 'rgba(232, 84, 84, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.96, 0);
    ctx.lineTo(w * 0.96, h);
    ctx.stroke();
  }, [histogram, bins]);

  return (
    <div className={styles.container} aria-label="Luminance histogram">
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        width={128}
        height={56}
      />
      <div className={styles.labels}>
        <span>0</span>
        <span>Histogram</span>
        <span>255</span>
      </div>
    </div>
  );
}

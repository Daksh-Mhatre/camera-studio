import { useState, useEffect, useRef, useCallback } from 'react';
import { computeHistogram } from '../utils/imageProcessing';

const SAMPLE_INTERVAL_MS = 500;
const HISTOGRAM_BINS = 64;

export function useHistogram({ videoRef, enabled }) {
  const [histogram, setHistogram] = useState(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const lastSampleRef = useRef(0);

  const sample = useCallback(() => {
    const video = videoRef?.current;
    if (!video || video.readyState < 2) return;

    const now = performance.now();
    if (now - lastSampleRef.current < SAMPLE_INTERVAL_MS) return;
    lastSampleRef.current = now;

    // Use offscreen canvas to grab a small sample
    if (!canvasRef.current) canvasRef.current = document.createElement('canvas');
    const canvas = canvasRef.current;
    const sampleW = 160;
    const sampleH = Math.floor(sampleW * (video.videoHeight / video.videoWidth));
    canvas.width = sampleW;
    canvas.height = sampleH || 90;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(video, 0, 0, sampleW, sampleH);

    try {
      const imageData = ctx.getImageData(0, 0, sampleW, sampleH);
      const data = computeHistogram(imageData, HISTOGRAM_BINS);
      setHistogram(data);
    } catch {
      // Cross-origin or security restriction - skip
    }
  }, [videoRef]);

  useEffect(() => {
    if (!enabled) {
      setHistogram(null);
      return;
    }

    let animFrameId;
    const loop = () => {
      sample();
      animFrameId = requestAnimationFrame(loop);
    };
    animFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameId);
  }, [enabled, sample]);

  return { histogram, bins: HISTOGRAM_BINS };
}

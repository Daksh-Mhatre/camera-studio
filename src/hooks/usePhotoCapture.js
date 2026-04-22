import { useState, useRef, useCallback } from 'react';
import { cameraService } from '../services/cameraService';
import { captureVideoFrame, applyAdjustmentsToCanvas } from '../utils/imageProcessing';
import { saveCapture, createThumbnail, generateFilename } from '../services/storageService';

export function usePhotoCapture({ stream, adjustments, imageFormat, imageQuality, imageExt, mirror }) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [burstActive, setBurstActive] = useState(false);
  const abortBurstRef = useRef(false);

  const capturePhoto = useCallback(async (videoEl) => {
    if (!videoEl || !stream) return null;
    setIsCapturing(true);
    try {
      // Draw current frame to canvas
      const sourceCanvas = document.createElement('canvas');
      const ctx = captureVideoFrame(videoEl, sourceCanvas, mirror);
      if (!ctx) return null;

      // Apply adjustments to a separate output canvas
      const outputCanvas = document.createElement('canvas');
      applyAdjustmentsToCanvas(sourceCanvas, outputCanvas, adjustments);

      // Try ImageCapture API first (higher quality on supported browsers)
      let blob = null;
      if (cameraService.hasImageCapture() && stream) {
        const track = cameraService.getVideoTrack(stream);
        if (track) {
          try {
            const ic = cameraService.createImageCapture(track);
            const rawBlob = await cameraService.takePhoto(ic, {
              imageWidth: videoEl.videoWidth,
              imageHeight: videoEl.videoHeight,
            });
            if (rawBlob) blob = rawBlob;
          } catch {
            // Fall through to canvas
          }
        }
      }

      // Canvas fallback
      if (!blob) {
        blob = await new Promise(resolve =>
          outputCanvas.toBlob(resolve, imageFormat, imageQuality)
        );
      }

      if (!blob) return null;

      const thumbnail = createThumbnail(outputCanvas, 240);
      const capture = await saveCapture({
        blob,
        type: 'photo',
        mimeType: imageFormat,
        thumbnail,
        width: outputCanvas.width,
        height: outputCanvas.height,
        adjustments: { ...adjustments },
      });

      return capture;
    } catch (err) {
      console.error('Capture error:', err);
      return null;
    } finally {
      setIsCapturing(false);
    }
  }, [stream, adjustments, imageFormat, imageQuality, imageExt, mirror]);

  const startBurst = useCallback(async (videoEl, count = 5, intervalMs = 200) => {
    if (burstActive || !videoEl || !stream) return [];
    abortBurstRef.current = false;
    setBurstActive(true);

    const results = [];
    for (let i = 0; i < count; i++) {
      if (abortBurstRef.current) break;
      const result = await capturePhoto(videoEl);
      if (result) results.push(result);
      if (i < count - 1 && !abortBurstRef.current) {
        await sleep(intervalMs);
      }
    }

    setBurstActive(false);
    return results;
  }, [burstActive, stream, capturePhoto]);

  const stopBurst = useCallback(() => {
    abortBurstRef.current = true;
    setBurstActive(false);
  }, []);

  return { capturePhoto, startBurst, stopBurst, isCapturing, burstActive };
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

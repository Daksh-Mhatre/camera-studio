import { useState, useEffect, useCallback } from 'react';
import { cameraService } from '../services/cameraService';

export function useCameraDevices() {
  const [cameras, setCameras] = useState([]);
  const [mics, setMics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const enumerate = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { cameras: cams, mics: m } = await cameraService.getDevices();
      setCameras(cams);
      setMics(m);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    enumerate();
    navigator.mediaDevices?.addEventListener?.('devicechange', enumerate);
    return () => navigator.mediaDevices?.removeEventListener?.('devicechange', enumerate);
  }, [enumerate]);

  return { cameras, mics, loading, error, refetch: enumerate };
}

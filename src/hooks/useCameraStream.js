import { useState, useEffect, useRef, useCallback } from 'react';
import { cameraService, checkCameraPermission } from '../services/cameraService';
import { parseCapabilities } from '../utils/capabilities';

export function useCameraStream({ deviceId, width, height, frameRate, facingMode, enabled = true }) {
  const [stream, setStream] = useState(null);
  const [capabilities, setCapabilities] = useState({});
  const [deviceSettings, setDeviceSettings] = useState({});
  const [permissionState, setPermissionState] = useState('unknown');
  const [error, setError] = useState(null);
  const [isReady, setIsReady] = useState(false);

  const streamRef = useRef(null);
  // Keep a ref of the key params so the effect can compare
  const paramsRef = useRef({ deviceId, width, height, frameRate, facingMode });
  paramsRef.current = { deviceId, width, height, frameRate, facingMode };

  const stopCurrent = useCallback(() => {
    if (streamRef.current) {
      cameraService.stopStream(streamRef.current);
      streamRef.current = null;
    }
  }, []);

  const startStream = useCallback(async () => {
    stopCurrent();
    setIsReady(false);
    setError(null);

    const perm = await checkCameraPermission();
    setPermissionState(perm);
    if (perm === 'denied') {
      setError('Camera permission denied. Allow access in browser settings.');
      return;
    }

    const { deviceId: did, width: w, height: h, frameRate: fps, facingMode: fm } = paramsRef.current;

    try {
      const constraints = cameraService.buildConstraints({ deviceId: did, width: w, height: h, frameRate: fps, facingMode: fm });
      const newStream = await cameraService.getStream(constraints);
      streamRef.current = newStream;

      const track = cameraService.getVideoTrack(newStream);
      if (track) {
        const caps = cameraService.getCapabilities(track);
        const settings = cameraService.getSettings(track);
        setCapabilities(parseCapabilities(caps));
        setDeviceSettings(settings);
      }

      setStream(newStream);
      setIsReady(true);
      setPermissionState('granted');
    } catch (err) {
      let msg = err.message || 'Failed to access camera.';
      if (err.name === 'NotAllowedError') { setPermissionState('denied'); msg = 'Camera permission denied.'; }
      else if (err.name === 'NotFoundError') msg = 'No camera found.';
      else if (err.name === 'NotReadableError') msg = 'Camera is in use by another application.';
      else if (err.name === 'OverconstrainedError') msg = 'Camera does not support the requested settings. Try a lower resolution.';
      setError(msg);
      setIsReady(false);
    }
  }, []); // intentionally empty — uses paramsRef

  // Re-start when any param changes (debounced slightly to avoid rapid restarts)
  useEffect(() => {
    if (!enabled) return;
    const id = setTimeout(startStream, 50);
    return () => {
      clearTimeout(id);
      stopCurrent();
      setStream(null);
      setIsReady(false);
    };
  }, [enabled, deviceId, width, height, frameRate, facingMode]); // eslint-disable-line

  const refreshSettings = useCallback(() => {
    const track = cameraService.getVideoTrack(streamRef.current);
    if (track) setDeviceSettings(cameraService.getSettings(track));
  }, []);

  const applyConstraint = useCallback(async (constraint) => {
    const track = cameraService.getVideoTrack(streamRef.current);
    if (!track) return false;
    const ok = await cameraService.applyConstraints(track, constraint);
    if (ok) refreshSettings();
    return ok;
  }, [refreshSettings]);

  return {
    stream, capabilities, deviceSettings,
    permissionState, error, isReady,
    applyConstraint, refreshSettings, restart: startStream,
  };
}

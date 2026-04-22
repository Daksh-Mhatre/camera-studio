import { useState, useEffect } from 'react';

export function useOrientation(enabled = true) {
  const [alpha, setAlpha] = useState(0); // compass heading
  const [beta, setBeta] = useState(0);   // front-back tilt
  const [gamma, setGamma] = useState(0); // left-right tilt
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const handler = (e) => {
      setAlpha(e.alpha ?? 0);
      setBeta(e.beta ?? 0);
      setGamma(e.gamma ?? 0);
      setSupported(true);
    };

    if (typeof DeviceOrientationEvent !== 'undefined') {
      // iOS 13+ requires permission
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        DeviceOrientationEvent.requestPermission()
          .then(state => {
            if (state === 'granted') {
              window.addEventListener('deviceorientation', handler);
            }
          })
          .catch(() => {});
      } else {
        window.addEventListener('deviceorientation', handler);
      }
    }

    return () => window.removeEventListener('deviceorientation', handler);
  }, [enabled]);

  return { alpha, beta, gamma, supported };
}

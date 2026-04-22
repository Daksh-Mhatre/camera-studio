/**
 * CameraService - abstracts all MediaDevices / MediaStreamTrack interactions
 */
export const cameraService = {
  /** Enumerate cameras + microphones */
  async getDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) return { cameras: [], mics: [] };
    const devices = await navigator.mediaDevices.enumerateDevices();
    return {
      cameras: devices.filter(d => d.kind === 'videoinput'),
      mics: devices.filter(d => d.kind === 'audioinput'),
    };
  },

  /** Get a camera stream with given constraints */
  async getStream(constraints) {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera API not supported in this browser.');
    }
    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    return stream;
  },

  /** Build video constraints from settings */
  buildConstraints({ deviceId, width, height, frameRate, facingMode }) {
    const video = { width: { ideal: width || 1920 }, height: { ideal: height || 1080 } };
    if (frameRate) video.frameRate = { ideal: frameRate };
    if (deviceId) video.deviceId = { exact: deviceId };
    else if (facingMode) video.facingMode = facingMode;
    return { video, audio: false };
  },

  /** Stop all tracks in a stream */
  stopStream(stream) {
    stream?.getTracks().forEach(t => t.stop());
  },

  /** Get the video track from stream */
  getVideoTrack(stream) {
    return stream?.getVideoTracks()[0] ?? null;
  },

  /** Read capabilities from a track */
  getCapabilities(track) {
    if (!track?.getCapabilities) return {};
    return track.getCapabilities();
  },

  /** Read current settings from a track */
  getSettings(track) {
    if (!track?.getSettings) return {};
    return track.getSettings();
  },

  /** Apply constraints to a live track */
  async applyConstraints(track, constraints) {
    if (!track?.applyConstraints) return false;
    try {
      await track.applyConstraints(constraints);
      return true;
    } catch (err) {
      console.warn('applyConstraints failed:', err.message);
      return false;
    }
  },

  /** Check if ImageCapture API is available */
  hasImageCapture() {
    return typeof ImageCapture !== 'undefined';
  },

  /** Create an ImageCapture object */
  createImageCapture(track) {
    if (!this.hasImageCapture()) return null;
    return new ImageCapture(track);
  },

  /** Grab a high-quality frame via ImageCapture */
  async grabFrame(imageCapture) {
    if (!imageCapture) return null;
    try {
      return await imageCapture.grabFrame();
    } catch {
      return null;
    }
  },

  /** Take a photo via ImageCapture */
  async takePhoto(imageCapture, options = {}) {
    if (!imageCapture) return null;
    try {
      return await imageCapture.takePhoto(options);
    } catch {
      return null;
    }
  },
};

/** Check permission state for camera */
export async function checkCameraPermission() {
  if (!navigator.permissions) return 'unknown';
  try {
    const result = await navigator.permissions.query({ name: 'camera' });
    return result.state; // 'granted' | 'denied' | 'prompt'
  } catch {
    return 'unknown';
  }
}

/** Check if camera access is available */
export function isCameraSupported() {
  return !!(navigator.mediaDevices?.getUserMedia);
}

/** Check if MediaRecorder is supported */
export function isRecordingSupported() {
  return typeof MediaRecorder !== 'undefined';
}

/** Get best supported video MIME type for recording */
export function getBestVideoMimeType() {
  const types = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ];
  for (const type of types) {
    if (MediaRecorder.isTypeSupported?.(type)) return type;
  }
  return '';
}

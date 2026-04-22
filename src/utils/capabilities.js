/**
 * Parses MediaTrackCapabilities into structured control descriptors
 * so UI can intelligently enable/disable controls
 */
export function parseCapabilities(caps = {}) {
  return {
    zoom: parseRange(caps.zoom),
    focusDistance: parseRange(caps.focusDistance),
    focusMode: parseEnum(caps.focusMode),
    exposureMode: parseEnum(caps.exposureMode),
    exposureCompensation: parseRange(caps.exposureCompensation),
    exposureTime: parseRange(caps.exposureTime),
    iso: parseRange(caps.iso),
    whiteBalanceMode: parseEnum(caps.whiteBalanceMode),
    colorTemperature: parseRange(caps.colorTemperature),
    brightness: parseRange(caps.brightness),
    contrast: parseRange(caps.contrast),
    saturation: parseRange(caps.saturation),
    sharpness: parseRange(caps.sharpness),
    torch: parseBool(caps.torch),
    pan: parseRange(caps.pan),
    tilt: parseRange(caps.tilt),
    facingMode: parseEnum(caps.facingMode),
    frameRate: parseRange(caps.frameRate),
    width: parseRange(caps.width),
    height: parseRange(caps.height),
  };
}

function parseRange(cap) {
  if (!cap || typeof cap !== 'object') return { supported: false };
  if (cap.min === undefined && cap.max === undefined) return { supported: false };
  return {
    supported: true,
    min: cap.min ?? 0,
    max: cap.max ?? 100,
    step: cap.step ?? 1,
  };
}

function parseEnum(cap) {
  if (!cap || !Array.isArray(cap) || cap.length === 0) return { supported: false, values: [] };
  return { supported: true, values: cap };
}

function parseBool(cap) {
  if (cap === undefined || cap === null) return { supported: false };
  if (Array.isArray(cap)) return { supported: cap.includes(true) };
  return { supported: !!cap };
}

/** Compute normalized 0-1 position within a range */
export function normalizeRange(value, min, max) {
  if (max === min) return 0;
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

/** Interpolate a value from 0-1 into a range */
export function denormalizeRange(normalized, min, max) {
  return min + normalized * (max - min);
}

/** Round to nearest step */
export function snapToStep(value, step) {
  if (!step || step === 0) return value;
  return Math.round(value / step) * step;
}

/** Feature support explanations for tooltip display */
export const FEATURE_EXPLANATIONS = {
  zoom: 'Optical/digital zoom control (device-dependent)',
  focusDistance: 'Manual focus distance (requires manual focus mode)',
  focusMode: 'Auto or manual focus modes',
  exposureMode: 'Auto or manual exposure modes',
  exposureCompensation: 'Exposure compensation (+/- EV)',
  exposureTime: 'Manual shutter speed (manual mode required)',
  iso: 'ISO/gain sensitivity (manual mode required)',
  whiteBalanceMode: 'White balance mode (auto/manual)',
  colorTemperature: 'Color temperature in Kelvin (manual WB required)',
  torch: 'Built-in torch/flash LED',
  brightness: 'Brightness adjustment',
  contrast: 'Contrast adjustment',
  saturation: 'Saturation adjustment',
  sharpness: 'Sharpness/edge enhancement',
};

// Camera capability keys that map to MediaTrackCapabilities
export const CAPABILITY_KEYS = {
  ZOOM: 'zoom',
  FOCUS_DISTANCE: 'focusDistance',
  FOCUS_MODE: 'focusMode',
  EXPOSURE_MODE: 'exposureMode',
  EXPOSURE_COMPENSATION: 'exposureCompensation',
  EXPOSURE_TIME: 'exposureTime',
  ISO: 'iso',
  WHITE_BALANCE_MODE: 'whiteBalanceMode',
  COLOR_TEMPERATURE: 'colorTemperature',
  BRIGHTNESS: 'brightness',
  CONTRAST: 'contrast',
  SATURATION: 'saturation',
  SHARPNESS: 'sharpness',
  TORCH: 'torch',
  PAN: 'pan',
  TILT: 'tilt',
  NOISE_REDUCTION: 'noiseSuppression',
  FACING_MODE: 'facingMode',
  FRAME_RATE: 'frameRate',
  WIDTH: 'width',
  HEIGHT: 'height',
};

// Grid overlay modes
export const GRID_MODES = {
  NONE: 'none',
  THIRDS: 'thirds',
  SQUARE: 'square',
  CENTER: 'center',
  GOLDEN: 'golden',
};

// Aspect ratios
export const ASPECT_RATIOS = [
  { label: 'Free', value: null },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '3:2', value: 3 / 2 },
  { label: '1:1', value: 1 },
  { label: '21:9', value: 21 / 9 },
];

// Common resolutions
export const RESOLUTIONS = [
  { label: '4K (3840×2160)', width: 3840, height: 2160 },
  { label: '1080p (1920×1080)', width: 1920, height: 1080 },
  { label: '720p (1280×720)', width: 1280, height: 720 },
  { label: '480p (854×480)', width: 854, height: 480 },
];

// Frame rates
export const FRAME_RATES = [24, 25, 30, 48, 60, 120];

// White balance presets
export const WB_PRESETS = [
  { label: 'Auto', value: 'continuous' },
  { label: 'Sunny', value: 'manual', temp: 5500 },
  { label: 'Cloudy', value: 'manual', temp: 6500 },
  { label: 'Shade', value: 'manual', temp: 7500 },
  { label: 'Tungsten', value: 'manual', temp: 3200 },
  { label: 'Fluorescent', value: 'manual', temp: 4000 },
  { label: 'Flash', value: 'manual', temp: 5500 },
];

// Image format options
export const IMAGE_FORMATS = [
  { label: 'JPEG (High)', value: 'image/jpeg', ext: 'jpg', quality: 0.95 },
  { label: 'JPEG (Balanced)', value: 'image/jpeg', ext: 'jpg', quality: 0.85 },
  { label: 'PNG (Lossless)', value: 'image/png', ext: 'png', quality: 1.0 },
  { label: 'WebP (High)', value: 'image/webp', ext: 'webp', quality: 0.95 },
  { label: 'WebP (Balanced)', value: 'image/webp', ext: 'webp', quality: 0.80 },
];

// Video bitrate presets
export const VIDEO_BITRATES = [
  { label: 'High (10 Mbps)', bitsPerSecond: 10_000_000 },
  { label: 'Medium (5 Mbps)', bitsPerSecond: 5_000_000 },
  { label: 'Low (2.5 Mbps)', bitsPerSecond: 2_500_000 },
  { label: 'Data Saver (1 Mbps)', bitsPerSecond: 1_000_000 },
];

// Shooting presets
export const SHOOTING_PRESETS = [
  {
    id: 'auto',
    label: 'Auto',
    icon: '◉',
    description: 'Full auto mode',
    adjustments: { exposure: 0, contrast: 0, saturation: 0, brightness: 0, temperature: 0, highlights: 0, shadows: 0, clarity: 0, vibrance: 0, vignette: 0 },
  },
  {
    id: 'portrait',
    label: 'Portrait',
    icon: '◎',
    description: 'Warm tones, soft contrast',
    adjustments: { exposure: 0.2, contrast: -5, saturation: 5, brightness: 5, temperature: 8, highlights: -10, shadows: 10, clarity: -5, vibrance: 10, vignette: 15 },
  },
  {
    id: 'landscape',
    label: 'Landscape',
    icon: '⬜',
    description: 'Rich colors, sharp detail',
    adjustments: { exposure: 0, contrast: 10, saturation: 15, brightness: 0, temperature: -5, highlights: -15, shadows: 5, clarity: 20, vibrance: 20, vignette: 10 },
  },
  {
    id: 'cinematic',
    label: 'Cinematic',
    icon: '▬',
    description: 'Teal & orange, dramatic',
    adjustments: { exposure: -0.3, contrast: 20, saturation: -5, brightness: -5, temperature: 10, highlights: -20, shadows: -10, clarity: 10, vibrance: -5, vignette: 30 },
  },
  {
    id: 'night',
    label: 'Night',
    icon: '◑',
    description: 'Low light, lifted shadows',
    adjustments: { exposure: 0.5, contrast: -10, saturation: -5, brightness: 10, temperature: 5, highlights: -30, shadows: 30, clarity: 5, vibrance: 0, vignette: 20 },
  },
  {
    id: 'monochrome',
    label: 'Mono',
    icon: '◐',
    description: 'Classic black & white',
    adjustments: { exposure: 0, contrast: 15, saturation: -100, brightness: 0, temperature: 0, highlights: -10, shadows: 10, clarity: 15, vibrance: 0, vignette: 20 },
  },
  {
    id: 'vivid',
    label: 'Vivid',
    icon: '✦',
    description: 'Punchy, high saturation',
    adjustments: { exposure: 0, contrast: 15, saturation: 30, brightness: 5, temperature: 0, highlights: -5, shadows: 5, clarity: 10, vibrance: 30, vignette: 0 },
  },
  {
    id: 'document',
    label: 'Document',
    icon: '▤',
    description: 'High contrast, clear text',
    adjustments: { exposure: 0.2, contrast: 40, saturation: -20, brightness: 10, temperature: 0, highlights: 0, shadows: -10, clarity: 30, vibrance: -10, vignette: 0 },
  },
];

// Default image adjustments
export const DEFAULT_ADJUSTMENTS = {
  exposure: 0,
  contrast: 0,
  saturation: 0,
  brightness: 0,
  temperature: 0,
  tint: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  clarity: 0,
  vibrance: 0,
  vignette: 0,
  sharpening: 0,
};

// Keyboard shortcuts
export const SHORTCUTS = {
  CAPTURE: ' ',        // Space
  RECORD: 'r',
  FULLSCREEN: 'f',
  GRID_CYCLE: 'g',
  HISTOGRAM: 'h',
  SETTINGS: 's',
  TIMER_TOGGLE: 't',
  MIRROR: 'm',
  ZOOM_IN: '+',
  ZOOM_OUT: '-',
  ZOOM_RESET: '0',
};

// Timer options (seconds)
export const TIMER_OPTIONS = [0, 3, 5, 10];

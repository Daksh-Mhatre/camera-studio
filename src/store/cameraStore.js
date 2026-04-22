import { create } from 'zustand';
import { DEFAULT_ADJUSTMENTS, SHOOTING_PRESETS, GRID_MODES } from '../constants';
import { saveSettings, loadSettings } from '../services/storageService';

const PERSIST_KEYS = [
  'selectedCameraId','selectedMicId','targetWidth','targetHeight','targetFrameRate','facingMode',
  'zoom','focusMode','exposureMode','exposureCompensation','whiteBalanceMode','colorTemperature',
  'torchEnabled','imageFormat','imageQuality','imageExt','mirrorPreview','timerDuration',
  'videoBitrate','audioEnabled','audioMuted',
  'gridMode','showHistogram','showLevelIndicator','showFocusPeaking','showZebraStripes',
  'showSafeArea','showMetadata','adjustments','activePresetId','activePanel',
];

const saved = loadSettings() || {};

const defaults = {
  // Device
  selectedCameraId: null,
  selectedMicId: null,
  targetWidth: 1920,
  targetHeight: 1080,
  targetFrameRate: 30,
  facingMode: 'environment',
  // Camera controls
  zoom: 1,
  focusMode: 'continuous',
  exposureMode: 'continuous',
  exposureCompensation: 0,
  whiteBalanceMode: 'continuous',
  colorTemperature: 5500,
  torchEnabled: false,
  // Image
  imageFormat: 'image/jpeg',
  imageQuality: 0.95,
  imageExt: 'jpg',
  mirrorPreview: false,
  timerDuration: 0,
  // Video
  videoBitrate: 5_000_000,
  audioEnabled: true,
  audioMuted: false,
  // UI overlays
  gridMode: GRID_MODES.THIRDS,
  showHistogram: false,
  showLevelIndicator: false,
  showFocusPeaking: false,
  showZebraStripes: false,
  showSafeArea: false,
  showMetadata: false,
  fullscreen: false,
  // Adjustments
  adjustments: { ...DEFAULT_ADJUSTMENTS },
  activePresetId: 'auto',
  // Panel
  activePanel: 'camera',
};

function persist(state) {
  const toSave = {};
  PERSIST_KEYS.forEach(k => { toSave[k] = state[k]; });
  saveSettings(toSave);
}

export const useCameraStore = create((set, get) => ({
  // Merge defaults with persisted
  ...defaults,
  ...saved,
  adjustments: { ...DEFAULT_ADJUSTMENTS, ...(saved.adjustments || {}) },

  // Runtime-only (never persisted)
  captures: [],
  fullscreen: false,

  set(partial) {
    set(partial);
    persist({ ...get(), ...partial });
  },

  setAdjustment(key, value) {
    const adjustments = { ...get().adjustments, [key]: value };
    set({ adjustments, activePresetId: 'custom' });
    persist({ ...get(), adjustments, activePresetId: 'custom' });
  },

  applyPreset(presetId) {
    const preset = SHOOTING_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    const adjustments = { ...DEFAULT_ADJUSTMENTS, ...preset.adjustments };
    set({ adjustments, activePresetId: presetId });
    persist({ ...get(), adjustments, activePresetId: presetId });
  },

  resetAdjustments() {
    const adjustments = { ...DEFAULT_ADJUSTMENTS };
    set({ adjustments, activePresetId: 'auto' });
    persist({ ...get(), adjustments, activePresetId: 'auto' });
  },

  addCapture(capture) {
    set(state => ({ captures: [capture, ...state.captures].slice(0, 100) }));
  },

  removeCapture(id) {
    set(state => ({ captures: state.captures.filter(c => c.id !== id) }));
  },
}));

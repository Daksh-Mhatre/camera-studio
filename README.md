# Camera Studio

A professional browser-based camera application — DSLR-inspired controls, real-time preview processing, photo/video capture, built honestly within browser API limits.

## Quick Start

```bash
npm install && npm run dev
```

## Feature Support Matrix

| Feature             | Chrome   | Firefox | Safari | Android |
|                     |          |         |        |         |
| Camera preview      | ✅      | ✅      | ✅     | ✅     |
| Hardware zoom       | ✅      | ❌      | ❌     | ✅     |
| Manual focus        | ✅ Some | ❌      | ❌     | ✅ Some |
| Exposure comp       | ✅ Some | ❌      | ❌     | ✅ Some |
| Torch/LED           | ✅ Mobile | ❌    | ❌     | ✅     |
| Photo capture       | ✅      | ✅      | ✅     | ✅     |
| Burst mode          | ✅      | ✅      | ✅     | ✅     |
| Video (WebM)        | ✅      | ✅      | ⚠️      | ✅    |
| Pause recording     | ✅      | ✅      | ❌      | ✅    |
| Live histogram      | ✅      | ✅      | ✅      | ✅    |
| Grid overlays       | ✅      | ✅      | ✅      | ✅    |
| Level indicator     | ✅      | ✅      | ✅ iOS13+ | ✅  |
| Gallery + IndexedDB | ✅      | ✅      | ✅      | ✅    |
| Settings persistence| ✅      | ✅      | ✅      | ✅    |
| PWA installable     | ✅      | ✅      | ✅      | ✅    |

## Architecture

```
src/
  components/camera/      CameraPreview
  components/controls/    ExposureControls, WhiteBalance, CaptureControls,
                          VideoControls, ImageAdjustments, ControlSlider
  components/gallery/     Gallery, GalleryItem
  components/layout/      Header, ControlSidebar, StatusBar
  components/overlays/    GridOverlay, HistogramOverlay, LevelIndicator,
                          FocusPoint, HUDOverlay
  constants/              Presets, formats, shortcuts
  hooks/                  useCameraStream, useCameraDevices, usePhotoCapture,
                          useRecorder, useHistogram, useShortcuts, useOrientation
  pages/                  CameraPage (main orchestrator)
  services/               cameraService, storageService
  store/                  Zustand state with localStorage persistence
  styles/                 CSS variables, globals
  utils/                  capabilities, imageProcessing, formatting
```

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Capture photo |
| `R` | Start/stop recording |
| `G` | Cycle grid overlay |
| `H` | Toggle histogram |
| `M` | Toggle mirror |
| `F` | Fullscreen |
| `Esc` | Cancel timer |

## Known Limitations

- No true RAW capture (browser limitation — highest quality JPEG/PNG/WebP used)
- Hardware controls only available on devices/browsers exposing MediaTrackCapabilities
- Desktop webcams rarely expose zoom/focus/ISO; Android Chrome with rear camera usually does
- Video stabilization not controllable via browser API

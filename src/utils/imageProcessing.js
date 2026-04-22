/**
 * Image processing pipeline — Canvas 2D + CSS filters.
 * All adjustments are non-destructive; applied at preview time via CSS
 * and at capture time via canvas pixel manipulation.
 */

/** Build a CSS filter string from adjustment values */
export function buildCSSFilter(adj) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const exposure  = Math.pow(2, clamp(adj.exposure  ?? 0, -3, 3));
  const brightness = 1 + clamp(adj.brightness ?? 0, -100, 100) / 100;
  const contrast   = 1 + clamp(adj.contrast   ?? 0, -100, 100) / 100;
  // Combine saturation + partial vibrance into CSS saturate (vibrance is approximated here;
  // true per-pixel vibrance is applied at capture time on the canvas)
  const saturation = Math.max(0, 1 + (clamp(adj.saturation ?? 0, -100, 100) +
                                       clamp(adj.vibrance   ?? 0, -100, 100) * 0.4) / 100);
  const totalBrightness = (brightness * exposure).toFixed(3);

  const parts = [
    `brightness(${totalBrightness})`,
    `contrast(${contrast.toFixed(3)})`,
    `saturate(${saturation.toFixed(3)})`,
  ];

  // Sharpening approximated as a slight unsharp-mask via contrast boost at high values
  const sharpening = clamp(adj.sharpening ?? 0, -100, 100);
  if (sharpening < -10) {
    // Blur for negative sharpening
    parts.push(`blur(${((-sharpening) * 0.008).toFixed(2)}px)`);
  }

  return parts.join(' ');
}

/** Map temperature (-100 cool → +100 warm) to CSS filter approximation */
export function temperatureToFilter(temp) {
  const t = Math.max(-100, Math.min(100, temp ?? 0));
  if (Math.abs(t) < 1) return '';
  // Warm: reduce blue, boost red via sepia + hue tweak
  // Cool: opposite via hue rotate
  const sepia = Math.abs(t) * 0.003;
  const hue = t > 0 ? -(t * 0.25) : -(t * 0.35);
  return `sepia(${sepia.toFixed(3)}) hue-rotate(${hue.toFixed(1)}deg)`;
}

/** Tint (-100 green → +100 magenta) as hue rotate approximation */
export function tintToFilter(tint) {
  const t = Math.max(-100, Math.min(100, tint ?? 0));
  if (Math.abs(t) < 1) return '';
  return `hue-rotate(${(t * 0.15).toFixed(1)}deg)`;
}

/** Combine all CSS-side filters for live preview */
export function buildPreviewFilters(adj) {
  const base = buildCSSFilter(adj);
  const temp = temperatureToFilter(adj.temperature ?? 0);
  const tint = tintToFilter(adj.tint ?? 0);
  return [base, temp, tint].filter(Boolean).join(' ') || 'none';
}

/**
 * Apply full adjustment pipeline to a canvas at capture time.
 * Handles tone curve (highlights/shadows/whites/blacks), vignette,
 * vibrance (per-pixel), and clarity (local contrast boost).
 */
export function applyAdjustmentsToCanvas(sourceCanvas, targetCanvas, adj) {
  targetCanvas.width  = sourceCanvas.width;
  targetCanvas.height = sourceCanvas.height;
  const ctx = targetCanvas.getContext('2d');

  // Apply CSS-side filters first
  const cssFilter = buildPreviewFilters(adj);
  ctx.filter = cssFilter !== 'none' ? cssFilter : '';
  ctx.drawImage(sourceCanvas, 0, 0);
  ctx.filter = '';

  const w = targetCanvas.width;
  const h = targetCanvas.height;

  // Pixel-level operations (tone curve + vibrance)
  const needsPixelWork =
    (adj.highlights ?? 0) !== 0 || (adj.shadows ?? 0) !== 0 ||
    (adj.whites ?? 0) !== 0     || (adj.blacks ?? 0) !== 0   ||
    (adj.vibrance ?? 0) !== 0;

  if (needsPixelWork) {
    try {
      const imageData = ctx.getImageData(0, 0, w, h);
      applyPixelPipeline(imageData, adj);
      ctx.putImageData(imageData, 0, 0);
    } catch { /* cross-origin or tainted canvas — skip */ }
  }

  // Clarity (local contrast via subtle sharpening overlay — composited)
  const clarity = adj.clarity ?? 0;
  if (Math.abs(clarity) > 2) {
    applyClarity(ctx, w, h, clarity);
  }

  // Vignette overlay
  const vignette = adj.vignette ?? 0;
  if (vignette > 1) {
    applyVignette(ctx, w, h, vignette / 100);
  }
}

/** Per-pixel tone curve + vibrance */
function applyPixelPipeline(imageData, adj) {
  const d = imageData.data;
  const lut = buildToneLUT(
    adj.highlights ?? 0,
    adj.shadows    ?? 0,
    adj.whites     ?? 0,
    adj.blacks     ?? 0
  );
  const vibranceAmt = Math.max(-1, Math.min(1, (adj.vibrance ?? 0) / 100));

  for (let i = 0; i < d.length; i += 4) {
    let r = lut[d[i]];
    let g = lut[d[i + 1]];
    let b = lut[d[i + 2]];

    // Vibrance: boost saturation most on low-saturation pixels (unlike raw saturation)
    if (vibranceAmt !== 0) {
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      // Low-saturation pixels get more boost; already-saturated pixels get less
      const vibFactor = vibranceAmt * (1 - sat);
      const mid = (r + g + b) / 3;
      r = clamp255(mid + (r - mid) * (1 + vibFactor));
      g = clamp255(mid + (g - mid) * (1 + vibFactor));
      b = clamp255(mid + (b - mid) * (1 + vibFactor));
    }

    d[i]     = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }
}

/** Build a 256-entry tone curve LUT */
function buildToneLUT(highlights, shadows, whites, blacks) {
  const lut = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    const n = i / 255;
    let v = n;

    // Shadows: lift/crush dark tones
    if (shadows !== 0) {
      const mask = Math.pow(1 - n, 2.2);  // perceptual weighting
      v += (shadows / 100) * 0.35 * mask;
    }
    // Highlights: lift/crush bright tones
    if (highlights !== 0) {
      const mask = Math.pow(n, 2.2);
      v += (highlights / 100) * 0.35 * mask;
    }
    // Whites: shift top end
    if (whites !== 0) {
      v += (whites / 100) * 0.18 * n;
    }
    // Blacks: shift bottom end
    if (blacks !== 0) {
      v += (blacks / 100) * 0.18 * (1 - n);
    }

    lut[i] = clamp255(Math.round(v * 255));
  }
  return lut;
}

/** Clarity: boost mid-frequency contrast via a blurred overlay (unsharp mask) */
function applyClarity(ctx, w, h, clarity) {
  const offscreen = document.createElement('canvas');
  offscreen.width = w;
  offscreen.height = h;
  const off = offscreen.getContext('2d');

  // Blur the current canvas state
  const blurPx = Math.max(1, Math.round(Math.min(w, h) * 0.008));
  off.filter = `blur(${blurPx}px)`;
  off.drawImage(ctx.canvas, 0, 0);
  off.filter = '';

  // Overlay with hard-light or overlay blending to boost local contrast
  const strength = Math.abs(clarity) / 100;
  if (clarity > 0) {
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = strength * 0.5;
    ctx.drawImage(offscreen, 0, 0);
  } else {
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = strength * 0.3;
    ctx.drawImage(offscreen, 0, 0);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}

/** Radial vignette gradient overlay */
function applyVignette(ctx, w, h, strength) {
  const cx = w / 2, cy = h / 2;
  const inner = Math.min(w, h) * 0.35;
  const outer = Math.max(w, h) * 0.85;

  const grad = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.85, strength * 0.75)})`);

  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
}

/** Capture a video frame to a canvas, optionally mirrored */
export function captureVideoFrame(video, canvas, mirror = false) {
  if (!video || !canvas) return null;
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) return null;

  canvas.width  = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (mirror) {
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);
    ctx.restore();
  } else {
    ctx.drawImage(video, 0, 0, w, h);
  }
  return ctx;
}

/** Compute a luminance histogram from ImageData */
export function computeHistogram(imageData, bins = 64) {
  const data = imageData.data;
  const hist = new Uint32Array(bins);
  const scale = bins / 256;
  for (let i = 0; i < data.length; i += 4) {
    // BT.709 perceptual luminance
    const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    hist[Math.min(bins - 1, lum * scale | 0)]++;
  }
  return hist;
}

function clamp255(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }

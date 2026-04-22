/** Format duration in seconds to MM:SS or HH:MM:SS */
export function formatDuration(seconds) {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = n => String(n).padStart(2, '0');
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(sec)}`;
  return `${pad(m)}:${pad(sec)}`;
}

/** Format bytes to human-readable string */
export function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/** Format exposure value */
export function formatEV(ev) {
  if (ev === 0) return '±0';
  return ev > 0 ? `+${ev.toFixed(1)}` : ev.toFixed(1);
}

/** Format temperature in Kelvin */
export function formatKelvin(k) {
  return `${Math.round(k)}K`;
}

/** Format a resolution label */
export function formatResolution(width, height) {
  if (!width || !height) return '—';
  return `${width}×${height}`;
}

/** Format frame rate */
export function formatFPS(fps) {
  return `${Math.round(fps)} fps`;
}

/** Format timestamp for display */
export function formatTimestamp(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString(undefined, {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/** Clamp a number between min and max */
export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/** Round to specified decimal places */
export function round(v, decimals = 2) {
  return Math.round(v * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

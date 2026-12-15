function smoothstep(e0: number, e1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/** Scroll progress (0–1) → morph value (0–3) that pauses on each of the four shapes. */
export function morphFromProgress(progress: number) {
  const s = Math.min(1, Math.max(0, progress)) * 3;
  const k = Math.min(Math.floor(s), 2);
  return k + smoothstep(0.28, 0.72, s - k);
}

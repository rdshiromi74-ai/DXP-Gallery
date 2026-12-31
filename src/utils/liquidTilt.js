// ==========================================================================
// DXP Gallery — Sensitive iOS Liquid Glass Pointer / Touch Motion Tracker
// ==========================================================================

export function attachGlassSpotlight(e) {
  const el = e.currentTarget;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const clientX = e.touches?.[0]?.clientX ?? e.clientX;
  const clientY = e.touches?.[0]?.clientY ?? e.clientY;
  if (typeof clientX !== 'number' || typeof clientY !== 'number') return;

  const x = ((clientX - rect.left) / rect.width) * 100;
  const y = ((clientY - rect.top) / rect.height) * 100;
  el.style.setProperty('--mx', `${x.toFixed(1)}%`);
  el.style.setProperty('--my', `${y.toFixed(1)}%`);
}

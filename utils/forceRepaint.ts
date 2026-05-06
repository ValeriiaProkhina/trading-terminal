/**
 * Forces a compositor/navigation repaint on WebKit (e.g. after removing fixed overlays).
 * Double requestAnimationFrame — no setTimeout.
 */
export function forceRepaint(): void {
  requestAnimationFrame(() => {
    document.body.style.transform = 'translateZ(0)';
    requestAnimationFrame(() => {
      document.body.style.transform = '';
    });
  });
}

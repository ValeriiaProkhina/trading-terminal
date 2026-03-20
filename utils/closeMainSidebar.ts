/** Dispatched on `window`; `Header` closes the main sidebar (Get Started / language / login). */
export const CLOSE_MAIN_SIDEBAR_EVENT = 'frontegra:close-main-sidebar';

export function requestCloseMainSidebar() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(CLOSE_MAIN_SIDEBAR_EVENT));
}

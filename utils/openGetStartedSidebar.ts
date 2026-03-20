/** Dispatched on `window`; `Header` opens the same sidebar as the Get Started CTA. */
export const OPEN_GET_STARTED_SIDEBAR_EVENT = 'frontegra:open-get-started';

export function openGetStartedSidebar() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_GET_STARTED_SIDEBAR_EVENT));
}

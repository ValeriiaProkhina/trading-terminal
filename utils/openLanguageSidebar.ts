/** Dispatched on `window`; `Header` opens the language sidebar. */
export const OPEN_LANGUAGE_SIDEBAR_EVENT = 'frontegra:open-language-sidebar';

export function openLanguageSidebar() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_LANGUAGE_SIDEBAR_EVENT));
}

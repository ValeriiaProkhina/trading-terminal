/**
 * News article page — layout & editorial tokens (Tailwind theme: article-*).
 * Use these instead of hardcoded hex in NewsArticlePage.
 */
export const ARTICLE_PAGE = {
  /** Page shell */
  canvas: 'bg-article-canvas',
  bodyText: 'text-article-body',
  headingText: 'text-article-heading',
  /** Accent link / category on hero (brand green) */
  accent: 'text-primary',
  accentHover: 'hover:opacity-80',
  /** Main column max width (~720px), centered in grid cell */
  articleColumnMax: 'max-w-[720px]',
  /** Sticky sidebar below header */
  sidebarStickyTop: 'top-24',
} as const;

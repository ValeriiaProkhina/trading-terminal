/**
 * Layout constants: container max-width = 1520px content + padding.
 * Containers do NOT stretch to full viewport width.
 * Exceptions (full-width allowed): background images, header right actions (Get started).
 * Tailwind: max-w-container-* (see tailwind.config.js).
 */
export const CONTAINER_CLASS =
  'mx-auto w-full max-w-container px-6 md:max-w-container-md md:px-10 lg:max-w-container-lg lg:px-12 2xl:max-w-container-2xl 2xl:px-12';

/** Hero title + breadcrumbs + trade page body — одна колонка ~1200px. */
export const PAGE_CONTENT_MAX_CLASS = 'mx-auto w-full max-w-[1200px] px-6';

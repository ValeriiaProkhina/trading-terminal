/** Carousel slides: local WebP plus Unsplash (`auto=format` for WebP when supported). */
export const ABOUT_UNSPLASH_SLIDES: { src: string; alt: string }[] = [
  {
    src: '/images/about-page/about-carousel-open-office-workspace.webp',
    alt: 'Bright open-plan office with long worktables, task lighting, and large windows overlooking the city',
  },
  {
    src: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80',
    alt: 'City business towers',
  },
  {
    src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80',
    alt: 'Team collaboration',
  },
  {
    src: 'https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1600&q=80',
    alt: 'Meeting and strategy',
  },
  {
    src: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1600&q=80',
    alt: 'Professional workspace',
  },
];

/** About Us — intro block (“basis for choice…”): unchanged editorial photo. */
export const ABOUT_INTRO_SECTION_IMAGE = {
  src: '/images/about-page/about-carousel-open-office-workspace.webp',
  alt: 'Bright open-plan office with long worktables, task lighting, and large windows overlooking the city',
} as const;

/** About Us — Detail 1 (Infrastructure / transparency). */
export const ABOUT_DETAIL_INFRASTRUCTURE_IMAGE = {
  src: '/images/about-page/about-detail-infrastructure.webp',
  alt: 'Contemporary office interior with workstations and glass partitions, conveying organized operations and institutional quality',
} as const;

/** About Us — Detail 2 (Client experience / consultation). */
export const ABOUT_DETAIL_CLIENT_EXPERIENCE_IMAGE = {
  src: '/images/about-page/about-detail-client-experience.webp',
  alt: 'Bright professional workspace focused on collaboration, clear communication, and high-touch client relationships',
} as const;

/** About Us — Principles section hero image (Liquidity-style editorial column). Not used in the photo carousel. */
export const ABOUT_PRINCIPLES_VISUAL_IMAGE = {
  src: '/images/about-page/about-principles-visual.webp',
  alt: 'Architectural interior with strong lines and calm lighting, echoing discipline, clarity, and long-term orientation',
} as const;

/** Extra About Us carousel-only photos (team / data collaboration). */
export const ABOUT_US_TEAM_CHARTS_OVERHEAD_IMAGE = {
  src: '/images/about-page/about-us-team-meeting-charts-overhead.webp',
  alt: 'Four professionals reviewing printed data charts around a coffee table in a spacious modern office lobby, seen from above',
} as const;

/** About Us hero — `Firefly (1).jpg` → 1x + @2x WebP (`about-us-hero-woman-dark-green-blazer*.webp`). */
export const ABOUT_LOCAL_HERO = '/images/about-page/about-us-hero-woman-dark-green-blazer.webp';
const ABOUT_LOCAL_HERO_2X = '/images/about-page/about-us-hero-woman-dark-green-blazer@2x.webp';
export const ABOUT_LOCAL_HERO_SRC_SET = `${ABOUT_LOCAL_HERO} 1392w, ${ABOUT_LOCAL_HERO_2X} 2784w`;

/**
 * About Us carousel: core about-page shots plus infrastructure, liquidity, and funds-protection imagery.
 * (Other pages keep using `ABOUT_UNSPLASH_SLIDES`.)
 */
export const ABOUT_US_CAROUSEL_SLIDES: { src: string; alt: string }[] = [
  { ...ABOUT_DETAIL_INFRASTRUCTURE_IMAGE },
  { ...ABOUT_DETAIL_CLIENT_EXPERIENCE_IMAGE },
  { ...ABOUT_US_TEAM_CHARTS_OVERHEAD_IMAGE },
  {
    src: '/images/liquidity-page/liquidity-intro.JPG',
    alt: 'Wide interior of a professional financial environment with clean lines and natural light',
  },
  {
    src: '/images/funds-protection-page/img.webp',
    alt: 'Professionals collaborating in a modern brokerage office, evoking the institutional setting where SIPC and supplemental insurance coverage protect client assets.',
  },
  {
    src: '/images/funds-protection-page/9873B47D-0EA0-4906-B199-6B891044DE3B.JPG',
    alt: 'Glass-walled meeting room with colleagues working together in a corporate office',
  },
];

/** Bundled neutral fallback if remote or local hero fails. */
export const ABOUT_IMAGE_FALLBACK = '/images/fallback.jpg';

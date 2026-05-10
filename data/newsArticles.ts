/**
 * Demo news content — replace with CMS / API when available.
 *
 * Images: stable Unsplash Image CDN URLs (fixed photo IDs, 1600×900 crop).
 * `source.unsplash.com/1600x900/?keyword` was discontinued (503) — keywords
 * per post map to themes: global economy, trading, energy, conference,
 * finance data, risk management, fintech, global economy.
 */

export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] };

/** Which tab on `/news` lists this article (economic calendar uses `ECONOMIC_CALENDAR_ROWS`). */
export type NewsPulseTab = 'market' | 'events';

export type CalendarImpact = 'low' | 'medium' | 'high';

/** Demo economic calendar rows — replace with API feed when available. */
export interface EconomicCalendarRow {
  id: string;
  /** Local session time label, e.g. "08:30" */
  time: string;
  dateIso: string;
  /** Region / market tag shown in the chip (e.g. US, EU, AS, GL). */
  countryCode: string;
  title: string;
  impact: CalendarImpact;
  previous?: string;
  forecast?: string;
  actual?: string;
}

/** Categories use trading-style labels (e.g. Crypto, Currencies, Commodities, Stocks & ETFs). */
export interface NewsArticle {
  slug: string;
  /** Display: "Mar 9, 2026" */
  date: string;
  dateIso: string;
  image: string;
  category: string;
  pulseTab: NewsPulseTab;
  /** Shown prominently on the events tab (e.g. session time). */
  eventSchedule?: string;
  title: string;
  description: string;
  title_ru?: string;
  title_es?: string;
  title_pl?: string;
  description_ru?: string;
  description_es?: string;
  description_pl?: string;
  lead: string;
  blocks: ArticleBlock[];
  readingTime: string;
  author: string;
  /** Short body intro for article page (before structured blocks). */
  content: string;
}

export function getLocalizedArticle(
  article: NewsArticle,
  lang: string,
): { title: string; description: string } {
  switch (lang) {
    case 'ru':
      return {
        title: article.title_ru ?? article.title,
        description: article.description_ru ?? article.description,
      };
    case 'es':
      return {
        title: article.title_es ?? article.title,
        description: article.description_es ?? article.description,
      };
    case 'pl':
      return {
        title: article.title_pl ?? article.title,
        description: article.description_pl ?? article.description,
      };
    default:
      return { title: article.title, description: article.description };
  }
}

export const ECONOMIC_CALENDAR_ROWS: EconomicCalendarRow[] = [
  {
    id: 'binance-perp-listing',
    time: '11:30',
    dateIso: '2026-03-11',
    countryCode: 'AS',
    title: 'Binance Lists New Perpetual Futures Pair',
    impact: 'medium',
    previous: 'Rumored',
    forecast: 'Confirmed',
    actual: 'Live',
  },
  {
    id: 'solana-maintenance',
    time: '06:00',
    dateIso: '2026-03-11',
    countryCode: 'GL',
    title: 'Solana Network Scheduled Maintenance Window',
    impact: 'low',
    previous: 'v1.18',
    forecast: 'Patch',
    actual: '—',
  },
  {
    id: 'token-unlock-sample',
    time: '16:00',
    dateIso: '2026-03-11',
    countryCode: 'GL',
    title: 'Major Layer-2 Token Unlock (Cliff)',
    impact: 'high',
    previous: '1.1B locked',
    forecast: '96M release',
    actual: '—',
  },
  {
    id: 'btc-etf-decision',
    time: '14:00',
    dateIso: '2026-03-12',
    countryCode: 'US',
    title: 'SEC Decision Window: BTC Spot ETF Filing',
    impact: 'high',
    previous: 'Delayed',
    forecast: 'Approval expected',
    actual: '—',
  },
  {
    id: 'eth-prague-upgrade',
    time: '09:00',
    dateIso: '2026-03-12',
    countryCode: 'EU',
    title: 'Ethereum Network Upgrade (Prague)',
    impact: 'high',
    previous: 'Testnet complete',
    forecast: 'Mainnet launch',
    actual: '—',
  },
  {
    id: 'coinbase-roadmap-listing',
    time: '17:00',
    dateIso: '2026-03-12',
    countryCode: 'US',
    title: 'Coinbase Spot Listing (Roadmap Asset)',
    impact: 'medium',
    previous: 'Under review',
    forecast: 'Go-live',
    actual: '—',
  },
  {
    id: 'btc-quarterly-expiry',
    time: '08:00',
    dateIso: '2026-03-13',
    countryCode: 'GL',
    title: 'BTC Quarterly Options & Perp Funding Reset',
    impact: 'medium',
    previous: '$8.2B notional',
    forecast: 'Max pain $62K',
    actual: '—',
  },
  {
    id: 'fomc-liquidity',
    time: '14:00',
    dateIso: '2026-03-13',
    countryCode: 'US',
    title: 'FOMC Rate Decision (Liquidity / Risk Assets)',
    impact: 'high',
    previous: '4.50%',
    forecast: 'Hold 4.50%',
    actual: '—',
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: 'from-abraham-accords-to-ai-ftas-trading-the-new-middle-east',
    date: 'Dec 11, 2025',
    dateIso: '2025-12-11',
    image:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&h=900&q=80',
    category: 'Stocks & ETFs',
    pulseTab: 'market',
    title: 'Middle East Stocks Pull In Global Capital',
    description:
      'Accords and new trade routes widen the equity opportunity set beyond oil — FX and headlines still move prices.',
    lead: 'Investors are repricing Middle Eastern risk assets as diversification, sovereign wealth deployment, and cross-border capital flows converge with a new generation of trade frameworks.',
    readingTime: '6 min read',
    author: 'Frontegra Research',
    content:
      'This note summarises how normalization and free-trade momentum expand the listed universe—and where liquidity and macro shocks still bite.',
    blocks: [
      {
        type: 'p',
        text: 'Normalization agreements and subsequent free-trade momentum have expanded the investable universe beyond traditional energy proxies. Equity benchmarks now include banks, logistics, and consumer names that benefit from regional integration—while still exhibiting sensitivity to oil volatility and USD funding conditions.',
      },
      {
        type: 'h2',
        text: 'Three structural themes',
      },
      {
        type: 'ul',
        items: [
          'Sovereign balance sheets deploying capital into infrastructure and technology partnerships.',
          'A younger, digitally native workforce accelerating fintech and payments adoption.',
          'Hedging demand from global asset managers seeking decorrelation from developed-market cycles.',
        ],
      },
      {
        type: 'p',
        text: 'For active desks, the playbook combines macro overlays (rates, FX, commodities) with single-name liquidity analysis. ETFs tracking regional indices can serve as tactical beta, but basis risk versus local listings remains material during stress periods.',
      },
      {
        type: 'h2',
        text: 'Risk checklist',
      },
      {
        type: 'p',
        text: 'Geopolitical headlines can gap markets before the cash session opens. Stress-test position sizing, monitor ADTV and borrow availability, and maintain clear escalation procedures for circuit-breaker events.',
      },
    ],
  },
  {
    slug: 'tail-risks-beneath-the-surface',
    date: 'Mar 9, 2026',
    dateIso: '2026-03-09',
    image:
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1600&h=900&q=80',
    category: 'Crypto',
    pulseTab: 'market',
    title: 'Calm Volatility Masks Hidden Liquidity Risk',
    description:
      'Crowded trades and ETF structures can gap when one corridor or factor book unwinds fast.',
    lead: 'When headline volatility compresses, portfolios often underweight second-order effects in credit spreads, commodity inventories, and cross-asset correlations.',
    readingTime: '5 min read',
    author: 'Frontegra Research',
    content:
      'Short placeholder content for article page: tail risks in funding, product structure, and index concentration often surface only under stress.',
    blocks: [
      {
        type: 'p',
        text: 'Recent supply shocks reminded markets that “calm” volatility regimes can hide crowding in carry trades and short-gamma positioning. A single corridor disruption can propagate through freight, insurance premia, and refined product curves within hours.',
      },
      {
        type: 'h2',
        text: 'Where desks focus',
      },
      {
        type: 'ul',
        items: [
          'Off-balance-sheet exposures via ETFs and total-return swaps.',
          'Liquidity mismatch in funds with daily liquidity but illiquid underlying assets.',
          'Concentration in a handful of mega-cap names driving index-level risk metrics.',
        ],
      },
      {
        type: 'p',
        text: 'Risk managers are updating stress scenarios to include simultaneous moves in energy, rates, and USD—as opposed to siloed shocks. The goal is not precision but survivability: can the book be reduced within predefined loss limits?',
      },
    ],
  },
  {
    slug: 'how-vulnerable-is-europe-to-energy-shocks',
    date: 'Mar 6, 2026',
    dateIso: '2026-03-06',
    image:
      'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=1600&h=900&q=80',
    category: 'Commodities',
    pulseTab: 'market',
    title: 'Europe Still Prices Energy Shocks Into Curves',
    description:
      'Gas and power forwards show how quickly supply stress can feed through to inflation prints.',
    lead: 'Storage levels, import diversification, and industrial demand elasticity together determine how quickly power and gas prices feed into core inflation expectations.',
    readingTime: '5 min read',
    author: 'Frontegra Research',
    content:
      'Short placeholder content for article page: we map curve shape, sector beta, and ECB reaction function under supply interruptions.',
    blocks: [
      {
        type: 'p',
        text: 'Europe’s energy system has become more flexible than a decade ago, but marginal supply still prices at a premium during cold snaps or unplanned outages. Traders watch TTF and power forwards alongside carbon prices to infer industrial curtailment risk.',
      },
      {
        type: 'h2',
        text: 'Transmission to equities',
      },
      {
        type: 'p',
        text: 'Chemicals, materials, and energy-intensive manufacturing underperform in shock scenarios, while utilities with regulated returns can behave differently by jurisdiction. Pan-European ETFs obscure this dispersion—sector and country filters matter.',
      },
      {
        type: 'ul',
        items: [
          'Monitor forward curves, not just spot prints.',
          'Watch EUR crosses for terms-of-trade effects.',
          'Track ECB communication on second-round inflation effects.',
        ],
      },
    ],
  },
  {
    slug: 'mk-exante-private-event-mexico-city',
    date: 'Mar 5, 2026',
    dateIso: '2026-03-05',
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1600&h=900&q=80',
    category: 'Currencies',
    pulseTab: 'events',
    eventSchedule: '17 Mar, 19:00 CST',
    title: 'Mexico City: LatAm Rates Briefing for Institutions',
    description:
      '17 Mar, 19:00 — LatAm rates, Mexico access, and execution for professional investors.',
    lead: 'An evening briefing for professional investors on LatAm rates, equity factor performance, and how global desks are accessing Mexico through multi-asset infrastructure.',
    readingTime: '2 min read',
    author: 'Frontegra Research',
    content:
      'Short placeholder content for article page: event recap and RSVP details for eligible counterparties.',
    blocks: [
      {
        type: 'p',
        text: 'Sessions cover execution quality in local versus ADR markets, currency hedging for international mandates, and regulatory considerations for cross-border distribution. Chatham House rules apply; materials are for eligible counterparties only.',
      },
      {
        type: 'h2',
        text: 'Agenda highlights',
      },
      {
        type: 'ul',
        items: [
          'Macro outlook: rates, inflation, and nearshoring capex.',
          'Equity sectors: financials, consumers, and export-linked industrials.',
          'Technology stack: APIs, custody, and real-time risk for institutional workflows.',
        ],
      },
      {
        type: 'p',
        text: 'RSVP through your coverage representative. Capacity is limited to ensure quality of discussion.',
      },
    ],
  },
  {
    slug: 'etf-flows-and-institutional-rotation-in-2026',
    date: 'Feb 28, 2026',
    dateIso: '2026-02-28',
    image:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&h=900&q=80',
    category: 'Stocks & ETFs',
    pulseTab: 'market',
    title: 'ETF Flows Move Dealer Inventory and Factor Tilts',
    description:
      'Creation data and single-stock liquidity matter when size hits a stressed secondary market.',
    lead: 'Flow data is no longer a retail curiosity—it is an input into systematic strategies and dealer inventory management.',
    readingTime: '6 min read',
    author: 'Frontegra Research',
    content:
      'Short placeholder content for article page: how AP activity, premiums, and index rebalances interact for asset owners.',
    blocks: [
      {
        type: 'p',
        text: 'Institutional adoption of ETFs for transition trades, cash equitization, and ESG-tilted core sleeves has deepened primary and secondary market liquidity. Authorized participants arbitrage premiums and discounts, but in stressed periods basis can widen sharply.',
      },
      {
        type: 'h2',
        text: 'Practical implications',
      },
      {
        type: 'ul',
        items: [
          'Use creation/redemption data alongside volume—not either alone.',
          'Understand index methodology changes and rebalance dates.',
          'Size trades with awareness of underlying liquidity in single names.',
        ],
      },
      {
        type: 'p',
        text: 'For wealth and advisory platforms, the shift is toward transparent, low-friction portfolios with clear risk labels. The winners combine robust product governance with education on tracking difference and tax treatment.',
      },
    ],
  },
  {
    slug: 'risk-management-for-multi-asset-trading-desks',
    date: 'Feb 19, 2026',
    dateIso: '2026-02-19',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1600&h=900&q=80',
    category: 'Currencies',
    pulseTab: 'market',
    title: 'One Risk Book, One Set of Limits and Stress Tests',
    description:
      'Unified limits and live P&L beat spreadsheets when correlations gap and leadership needs answers fast.',
    lead: 'The best risk systems are boring: they enforce pre-trade checks, aggregate exposures consistently, and produce audit trails regulators can follow.',
    readingTime: '5 min read',
    author: 'Frontegra Research',
    content:
      'Short placeholder content for article page: a concise framework for limits, real-time P&L, and escalation.',
    blocks: [
      {
        type: 'p',
        text: 'Desks trading rates, FX, equities, and derivatives from one book need a single lens on greeks, sensitivities, and stress P&L. Siloed spreadsheets fail when markets gap and leadership demands answers in minutes.',
      },
      {
        type: 'h2',
        text: 'Core controls',
      },
      {
        type: 'ul',
        items: [
          'Hard limits by instrument, tenor, and counterparty.',
          'Real-time VaR or expected shortfall with complementary stress grids.',
          'Model risk governance for pricing and correlation assumptions.',
        ],
      },
      {
        type: 'p',
        text: 'Regulatory expectations continue to converge on demonstrable governance: who approved limit breaches, what was done to remediate, and how incidents feed into annual reviews.',
      },
    ],
  },
  {
    slug: 'fintech-trends-shaping-institutional-fx-workflows',
    date: 'Feb 7, 2026',
    dateIso: '2026-02-07',
    image:
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&h=900&q=80',
    category: 'Currencies',
    pulseTab: 'market',
    title: 'Cloud and APIs Trim FX Cost and Latency',
    description:
      'Modular stacks speed rollouts; contracts, keys, and data rights still decide what reaches production.',
    lead: 'Buy-side and sell-side firms are replatforming for modularity: best-of-breed execution, centralized risk, and cloud-native reporting.',
    readingTime: '6 min read',
    author: 'Frontegra Research',
    content:
      'Short placeholder content for article page: what to validate before wiring EMS, OMS, and custodians through APIs.',
    blocks: [
      {
        type: 'p',
        text: 'REST and streaming APIs now connect EMS, OMS, and custodians with fewer manual reconciliations. The constraint is rarely technology alone—it is contract structure, data ownership, and change management across front and back office.',
      },
      {
        type: 'h2',
        text: 'What to evaluate',
      },
      {
        type: 'ul',
        items: [
          'Latency and failover for critical order paths.',
          'Encryption, key rotation, and vendor SOC reports.',
          'Interoperability with existing TCA and compliance tooling.',
        ],
      },
      {
        type: 'p',
        text: 'Firms that treat integration as a product—not a project—see faster time to market for new strategies and jurisdictions.',
      },
    ],
  },
  {
    slug: 'global-macro-asia-session-liquidity-patterns',
    date: 'Jan 22, 2026',
    dateIso: '2026-01-22',
    image:
      'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1600&h=900&q=80',
    category: 'Currencies',
    pulseTab: 'market',
    title: 'Asia Session: Size Trades When Liquidity Overlaps',
    description:
      'Depth is best when Tokyo and Hong Kong align; watch USD funding and mainland headline risk.',
    lead: 'The Asia session is not monolithic: liquidity builds in waves tied to local opens, cross-border repatriation flows, and headline risk from mainland markets.',
    readingTime: '5 min read',
    author: 'Frontegra Research',
    content:
      'Short placeholder content for article page: session map for macro books routing risk through multiple APAC hubs.',
    blocks: [
      {
        type: 'p',
        text: 'Global macro portfolios often run positions through multiple hubs. Understanding when regional dealers widen spreads—and when systematic strategies rebalance—helps avoid paying unnecessary implementation shortfall.',
      },
      {
        type: 'h2',
        text: 'Execution notes',
      },
      {
        type: 'ul',
        items: [
          'Slice large orders across overlaps with deepest central limit order books.',
          'Watch USD liquidity during U.S. holiday weeks.',
          'Use futures and ETFs for beta, but mind roll costs and tax.',
        ],
      },
      {
        type: 'p',
        text: 'As electronic liquidity grows, relationship-driven blocks still matter for size in less transparent names. Hybrid workflows are the institutional norm.',
      },
    ],
  },
  {
    slug: 'singapore-derivatives-and-risk-symposium-2026',
    date: 'Apr 2, 2026',
    dateIso: '2026-04-02',
    image:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&h=900&q=80',
    category: 'Stocks & ETFs',
    pulseTab: 'events',
    eventSchedule: '2 Apr, 18:30 SGT',
    title: 'Singapore: Derivatives Workflow and Cross-Asset Risk',
    description:
      'Half-day symposium for professional participants — listed derivatives, margin, and real-time risk in multi-asset books.',
    lead: 'A concise institutional session on how listed derivatives, clearing, and cross-asset risk reporting fit together for APAC desks.',
    readingTime: '2 min read',
    author: 'Frontegra Research',
    content:
      'Short placeholder content for article page: agenda, eligibility, and RSVP for the Singapore symposium.',
    blocks: [
      {
        type: 'p',
        text: 'Sessions cover listed equity and index derivatives, FX overlays, and how margin models interact with treasury policy. Chatham House rules apply; attendance is limited to eligible counterparties.',
      },
      {
        type: 'h2',
        text: 'Focus areas',
      },
      {
        type: 'ul',
        items: [
          'Cross-asset stress and limit frameworks.',
          'Connectivity between OMS, risk, and clearing.',
          'Regulatory themes affecting APAC listed markets.',
        ],
      },
      {
        type: 'p',
        text: 'RSVP through your coverage representative.',
      },
    ],
  },
];

export function getArticleBySlug(slug: string | undefined): NewsArticle | undefined {
  if (!slug) return undefined;
  return NEWS_ARTICLES.find((a) => a.slug === slug);
}

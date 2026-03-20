/**
 * Demo news content — replace with CMS / API when available.
 */

export type ArticleBlock =
  | { type: 'p'; text: string }
  | { type: 'h2'; text: string }
  | { type: 'ul'; items: string[] };

export interface NewsArticle {
  slug: string;
  date: string;
  dateIso: string;
  image: string;
  category: string;
  title: string;
  description: string;
  lead: string;
  blocks: ArticleBlock[];
}

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    slug: 'from-abraham-accords-to-ai-ftas-trading-the-new-middle-east',
    date: 'Dec 11, 2025',
    dateIso: '2025-12-11',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1600&q=80&auto=format&fit=crop',
    category: 'Insights',
    title: 'From the Abraham Accords to AI to FTAs: how to trade the new Middle East',
    description:
      'The global economic and geopolitical landscape is shifting under the combined weight of uneven monetary policy, regional trade agreements, and technology adoption.',
    lead: 'Investors are repricing Middle Eastern risk assets as diversification, sovereign wealth deployment, and cross-border capital flows converge with a new generation of trade frameworks.',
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
      'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1600&q=80&auto=format&fit=crop',
    category: 'Markets',
    title: 'What are the tail risks beneath the surface?',
    description: 'Gulf disruptions reveal fragile foundations across funding and liquidity.',
    lead: 'When headline volatility compresses, portfolios often underweight second-order effects in credit spreads, commodity inventories, and cross-asset correlations.',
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
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1600&q=80&auto=format&fit=crop',
    category: 'Markets',
    title: 'How vulnerable is Europe to energy shocks?',
    description: 'Evaluating the economic fallout of supply disruptions and policy responses.',
    lead: 'Storage levels, import diversification, and industrial demand elasticity together determine how quickly power and gas prices feed into core inflation expectations.',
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
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1600&q=80&auto=format&fit=crop',
    category: 'Events',
    title: 'MK x EXANTE — Private Event in Mexico City',
    description:
      'On 17 March at 7:00 PM, we host MK x EXANTE at Call Me Lola in Mexico City, Mexico.',
    lead: 'An evening briefing for professional investors on LatAm rates, equity factor performance, and how global desks are accessing Mexico through multi-asset infrastructure.',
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
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1600&q=80&auto=format&fit=crop',
    category: 'ETFs',
    title: 'ETF flows and institutional rotation in 2026',
    description:
      'How listed funds are shaping liquidity, factor exposure, and transition paths for large asset owners.',
    lead: 'Flow data is no longer a retail curiosity—it is an input into systematic strategies and dealer inventory management.',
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
      'https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=1600&q=80&auto=format&fit=crop',
    category: 'Risk',
    title: 'Risk management for multi-asset trading desks',
    description:
      'A framework for limits, real-time P&L, and escalation when correlations break down.',
    lead: 'The best risk systems are boring: they enforce pre-trade checks, aggregate exposures consistently, and produce audit trails regulators can follow.',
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
      'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1600&q=80&auto=format&fit=crop',
    category: 'Fintech',
    title: 'Fintech trends shaping institutional FX workflows',
    description:
      'APIs, cloud post-trade, and data standards are compressing latency and operational cost.',
    lead: 'Buy-side and sell-side firms are replatforming for modularity: best-of-breed execution, centralized risk, and cloud-native reporting.',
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
      'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1600&q=80&auto=format&fit=crop',
    category: 'Markets',
    title: 'Global macro: Asia session liquidity patterns',
    description:
      'How Tokyo, Hong Kong, and Singapore overlaps affect spreads and execution quality.',
    lead: 'The Asia session is not monolithic: liquidity builds in waves tied to local opens, cross-border repatriation flows, and headline risk from mainland markets.',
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
];

export function getArticleBySlug(slug: string | undefined): NewsArticle | undefined {
  if (!slug) return undefined;
  return NEWS_ARTICLES.find((a) => a.slug === slug);
}

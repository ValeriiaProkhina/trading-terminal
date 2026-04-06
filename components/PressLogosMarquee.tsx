/**
 * Infinite press / media logo strip — same marquee pattern as {@link ExchangesMap} exchange logos.
 */
type MarqueeItem = { name: string; src: string; scale?: number };

const MARQUEE_SEGMENTS = 4;

const PRESS_MARQUEE_ITEMS: MarqueeItem[] = [
  { name: 'The Wall Street Journal', src: '/icons/The_Wall_Street_Journal_Logo.svg', scale: 1.15 },
  { name: 'Financial Times', src: '/icons/FT-logo.svg', scale: 1.05 },
  { name: 'Investors Chronicle', src: '/icons/investors-chronicle-logo.svg', scale: 1.1 },
  { name: 'Bloomberg', src: '/icons/Bloomberg_Television_logo.svg', scale: 1.12 },
  { name: 'Axios', src: '/icons/Axios_logo.svg', scale: 1 },
];

function MarqueeLogo({ name, src, scale = 1 }: { name: string; src: string; scale?: number }) {
  const scaled = scale !== 1;

  return (
    <div
      className={`
        group
        flex h-14 w-[140px] shrink-0 items-center justify-center
        transition-all duration-500
        ${scaled ? 'z-[1]' : ''}
      `}
      aria-label={name}
    >
      <img
        src={src}
        alt=""
        className="
          max-h-10 w-full object-contain
          opacity-80
          transition-all duration-500
          group-hover:opacity-100
          group-hover:scale-105
        "
        style={scaled ? { transform: `scale(${scale})` } : undefined}
      />
    </div>
  );
}

export function PressLogosMarquee() {
  return (
    <section className="border-t border-black/[0.04] bg-white" aria-label="Media coverage">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/[0.06] via-transparent to-primary/[0.06]" />

        <div className="relative animate-marquee-exchanges flex w-max items-center gap-16 py-4">
          {Array.from({ length: MARQUEE_SEGMENTS }, (_, seg) =>
            PRESS_MARQUEE_ITEMS.map((item, j) => (
              <MarqueeLogo
                key={`${item.name}-${seg}-${j}`}
                name={item.name}
                src={item.src}
                scale={item.scale}
              />
            )),
          ).flat()}
        </div>
      </div>
    </section>
  );
}

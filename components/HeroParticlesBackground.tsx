import { useEffect, useState } from 'react';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

const PLEXUS_OPTIONS = {
  fullScreen: { enable: false },
  pauseOnOutsideViewport: false,
  background: { color: { value: 'transparent' } },
  fpsLimit: 120,
  particles: {
    color: { value: '#03594a' },
    links: {
      color: '#03594a',
      distance: 150,
      enable: true,
      opacity: 0.4,
      width: 1,
    },
    move: {
      enable: true,
      speed: 0.3,
      direction: 'none' as const,
      random: false,
      straight: false,
      outModes: { default: 'bounce' as const },
    },
    number: {
      density: { enable: true, area: 1000 },
      value: 60,
    },
    opacity: { value: { min: 0.3, max: 0.8 } },
    shape: { type: 'circle' as const },
    size: { value: { min: 1, max: 3 } },
  },
  detectRetina: true,
};
const TWO_XL_BREAKPOINT = 1520; // 2xl in project tailwind.config

interface HeroParticlesBackgroundProps {
  className?: string;
}

export function HeroParticlesBackground({ className = '' }: HeroParticlesBackgroundProps) {
  const [init, setInit] = useState(false);
  const [useParticles, setUseParticles] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    })
      .then(() => {
        if (typeof window !== 'undefined') {
          (window as Window & { __heroParticlesInit?: boolean }).__heroParticlesInit = true;
          console.log('[HeroParticles] tsparticles engine + slim bundle initialized');
        }
        setInit(true);
      })
      .catch((err) => {
        console.error('[HeroParticles] init failed', err);
      });
  }, []);

  useEffect(() => {
    const check = () => setUseParticles(window.innerWidth >= TWO_XL_BREAKPOINT);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (!useParticles || !init) {
    return null;
  }

  const handleParticlesLoaded = async (container?: unknown) => {
    if (typeof window === 'undefined') return;
    const c = container as {
      particles?: { count?: number; length?: number };
      plugins?: Map<string, unknown> | Record<string, unknown>;
    } | undefined;
    (window as Window & { __heroParticlesContainer?: unknown }).__heroParticlesContainer = container;
    const count = c?.particles?.count ?? c?.particles?.length ?? 0;
    const pluginNames = c?.plugins
      ? c.plugins instanceof Map
        ? [...c.plugins.keys()]
        : Object.keys(c.plugins)
      : [];
    console.log('[HeroParticles] canvas loaded', { particlesCount: count, plugins: pluginNames });
  };

  return (
    <div className={`absolute inset-0 h-full w-full ${className}`}>
      <Particles
        id="hero-plexus"
        className="h-full w-full"
        options={PLEXUS_OPTIONS}
        particlesLoaded={handleParticlesLoaded}
      />
    </div>
  );
}

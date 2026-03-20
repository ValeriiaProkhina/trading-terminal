import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from './ui/utils';
import { openGetStartedSidebar } from '../utils/openGetStartedSidebar';

const BANNER_BG_WEBP = '/images/background1.webp';
const BANNER_BG_JPG = '/images/background1.JPG';

/**
 * CTA behavior (three modes, mutually exclusive in practice):
 *
 * 1) **Default (nothing passed)** — кнопка вызывает `openGetStartedSidebar()` (тот же правый сайдбар, что «Get Started» в хедере).
 *    Раньше по умолчанию был переход на `/#register` через `<Link>`; это заменили, чтобы совпадало с хедером.
 *
 * 2) **`ctaTo`** (опциональный проп) — если задан, кнопка становится **ссылкой** (`<Link>`) на этот путь.
 *    Это как раз «точка расширения» для продукта/бэкенда: открыть другую страницу, hash-роут (`/#register`),
 *    внешний поток онбординга и т.д. Проп был в компоненте с самого начала как способ явно задать URL CTA.
 *
 * 3) **`onCtaClick`** без `ctaTo` — обычная **кнопка** с вашим обработчиком (аналитика, вызов API, редирект вручную).
 *    Удобно, если логика не укладывается в один `ctaTo`.
 */
export type ContentBannerProps = {
  title: string;
  description: string;
  ctaText: string;
  /**
   * Явный URL для CTA → рендерится `<Link>` (React Router).
   * Не передавайте, если нужен сайдбар Get Started или свой `onCtaClick`.
   */
  ctaTo?: string;
  /**
   * Своя логика по клику (без навигации через `ctaTo`).
   * Имеет смысл только если `ctaTo` не задан.
   */
  onCtaClick?: () => void;
  className?: string;
};

function CtaLink({ to, className, children }: { to: string; className: string; children: ReactNode }) {
  if (to.includes('#')) {
    const [pathname, hashPart] = to.split('#');
    return (
      <Link to={{ pathname: pathname || '/', hash: hashPart || undefined }} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}

/**
 * Full-viewport-width fintech hero: geometric BG edge-to-edge, copy in ~1280px shell, text column ~640px.
 */
export function ContentBanner({
  title,
  description,
  ctaText,
  ctaTo,
  onCtaClick,
  className,
}: ContentBannerProps) {
  const useLink = Boolean(ctaTo);
  const useCustomButton = !useLink && typeof onCtaClick === 'function';
  const ctaClassName =
    'inline-flex items-center justify-center rounded-button bg-primary px-6 py-3 text-[15px] font-medium text-primary-foreground transition-colors duration-200 hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

  return (
    <section
      className={cn(
        /* Break out of parent max-width container to true viewport width */
        'relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2 overflow-x-clip',
        'flex min-h-[320px] flex-col justify-center md:min-h-[380px] lg:min-h-[420px]',
        className,
      )}
    >
      {/* Full-bleed background — no horizontal padding on this layer */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        <picture className="absolute inset-0 block">
          <source type="image/webp" srcSet={BANNER_BG_WEBP} />
          <img
            src={BANNER_BG_JPG}
            alt=""
            className="h-full w-full object-cover object-center opacity-[0.48] saturate-[0.88]"
            decoding="async"
          />
        </picture>
        {/* Лёгкая вуаль — картинка читается, текст слева не теряется */}
        <div className="absolute inset-0 bg-white/18" />
        {/* Многостоповый L→R: плотный белый только под колонкой текста, справа фон заметен */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0.88) 18%, rgba(255,255,255,0.55) 38%, rgba(255,255,255,0.2) 58%, rgba(255,255,255,0.06) 75%, rgba(255,255,255,0) 92%)',
          }}
          aria-hidden
        />
      </div>

      {/* Centered layout shell — content only; background is not clipped by this width */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6 py-12 md:px-10 md:py-20 lg:px-12 lg:py-28">
        <div className="max-w-[42rem] text-left">
          <h1 className="font-heading text-[2.5rem] font-semibold leading-[1.12] tracking-tight text-foreground md:text-[2.75rem] lg:text-[3.25rem] xl:text-[3.5rem]">
            {title}
          </h1>
          <p className="mt-5 max-w-[40rem] text-base leading-relaxed text-[#6B7280] md:text-[17px] md:leading-relaxed">
            {description}
          </p>
          <div className="mt-8 md:mt-10">
            {useLink ? (
              <CtaLink to={ctaTo!} className={ctaClassName}>
                {ctaText}
              </CtaLink>
            ) : (
              <button
                type="button"
                className={ctaClassName}
                onClick={useCustomButton ? onCtaClick : openGetStartedSidebar}
              >
                {ctaText}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PAGE_CONTENT_MAX_CLASS } from '../config/layout';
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
  /** Над заголовком (напр. хлебные крошки) — уже внутри hero, слева. */
  breadcrumbs?: ReactNode;
  /**
   * Фон hero (`<picture>`: webp + fallback). За замовчуванням — глобальний маркетинговий банер.
   * Для підпунктів меню «Торговля» передавайте `TRADE_CONTENT_BANNER_BACKGROUND` (`components/trading/tradeContentBannerMedia`).
   */
  background?: { webp: string; fallback: string };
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
 * Hero в колонке контента (напр. `/trade/*`): фон и текст не выходят за `main`.
 * Не используем `100vw` / центрирование по viewport — иначе на md–xl copy уезжает под фиксированный левый rail (~92–100px).
 */
export function ContentBanner({
  title,
  description,
  ctaText,
  ctaTo,
  onCtaClick,
  className,
  breadcrumbs,
  background,
}: ContentBannerProps) {
  const bannerWebp = background?.webp ?? BANNER_BG_WEBP;
  const bannerFallback = background?.fallback ?? BANNER_BG_JPG;
  const useLink = Boolean(ctaTo);
  const useCustomButton = !useLink && typeof onCtaClick === 'function';
  const ctaClassName =
    'hero-cta hero-cta-primary hero-reveal group btn-hero-primary !shadow-none hover:!bg-primary-active hover:!shadow-[0_14px_32px_rgba(0,0,0,0.34)] motion-reduce:!animate-none motion-reduce:!opacity-100 motion-reduce:!translate-y-0';

  return (
    <section
      className={cn(
        'relative w-full min-w-0 overflow-x-clip',
        'flex min-h-[320px] flex-col justify-center md:min-h-[380px] lg:min-h-[420px]',
        className,
      )}
    >
      {/* Full-bleed background — no horizontal padding on this layer */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        <picture className="absolute inset-0 block">
          <source type="image/webp" srcSet={bannerWebp} />
          <img
            src={bannerFallback}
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
        {/* Доп. вуаль сверху — читаемость крошек и заголовка */}
        <div
          className="absolute inset-x-0 top-0 z-[1] h-[min(40%,220px)] bg-gradient-to-b from-white/70 to-transparent pointer-events-none"
          aria-hidden
        />
      </div>

      {/* Та же ширина колонки, что и у body: PAGE_CONTENT_MAX_CLASS */}
      <div
        className={cn(
          'relative z-10 py-12 md:py-16 lg:py-20',
          PAGE_CONTENT_MAX_CLASS,
        )}
      >
        <div className="max-w-[42rem] text-left">
          {breadcrumbs ? <div className="mb-6 text-left">{breadcrumbs}</div> : null}
          <h1
            className={cn(
              'mb-4 font-heading text-[2.5rem] font-semibold leading-[1.12] tracking-tight text-foreground md:text-[2.75rem] lg:text-[3.25rem] xl:text-[3.5rem]',
              breadcrumbs && 'mt-2',
            )}
          >
            {title}
          </h1>
          <p className="max-w-[40rem] text-base leading-relaxed text-[#6B7280] md:text-[17px] md:leading-relaxed">
            {description}
          </p>
          <div className="mt-8 md:mt-10">
            {useLink ? (
              <CtaLink to={ctaTo!} className={cn(ctaClassName, 'no-underline')}>
                <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                  {ctaText}
                </span>
                <span className="btn-chevron-wrap btn-chevron-wrap-5">
                  <svg className="h-5 w-5 btn-chevron-reveal" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
                </span>
              </CtaLink>
            ) : (
              <button
                type="button"
                className={ctaClassName}
                onClick={useCustomButton ? onCtaClick : openGetStartedSidebar}
              >
                <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                  {ctaText}
                </span>
                <span className="btn-chevron-wrap btn-chevron-wrap-5">
                  <svg className="h-5 w-5 btn-chevron-reveal" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

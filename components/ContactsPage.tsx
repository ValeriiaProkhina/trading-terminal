import type { ReactNode } from 'react';
import { useId } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import type { Language } from '../App';
import { translations } from '../translations';
import { CONTAINER_CLASS } from '../config/layout';
import { Breadcrumb } from './Breadcrumb';
import { cn } from './ui/utils';

// ─── Types (API-ready: same shape as a typical GET /contacts/departments payload) ───

export type ContactDepartment = {
  /** Stable id for keys, analytics, and cache — optional until API provides it */
  id?: string;
  title: string;
  body: string;
  email: string;
};

export type ContactsPageProps = {
  language: Language;
  /**
   * When set, replaces translation-built department list (e.g. CMS / API).
   * Pass `[]` to show empty state. Omit / `undefined` to use copy from `translations`.
   */
  departments?: ContactDepartment[] | null;
  /** Reserved for skeleton UI when wiring a data hook */
  isLoadingDepartments?: boolean;
};

const CARD_HOVER =
  'transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none';

const ICON_WRAP_PRIMARY =
  'flex size-11 shrink-0 items-center justify-center rounded-xl border border-black/[0.07] bg-white/80 text-foreground/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]';

/** Subtle noise (feTurbulence) — opacity kept very low for premium feel without tint */
const HERO_NOISE_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 256 256'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E";

function buildDepartmentsFromTranslations(
  t: (typeof translations)['en']['contactsPage'],
): ContactDepartment[] {
  return [
    { id: 'trading', title: t.deptTradingTitle, body: t.deptTradingBody, email: t.deptTradingEmail },
    { id: 'finance', title: t.deptFinanceTitle, body: t.deptFinanceBody, email: t.deptFinanceEmail },
    { id: 'legal', title: t.deptLegalTitle, body: t.deptLegalBody, email: t.deptLegalEmail },
    { id: 'support', title: t.deptSupportTitle, body: t.deptSupportBody, email: t.deptSupportEmail },
    {
      id: 'verification',
      title: t.deptVerificationTitle,
      body: t.deptVerificationBody,
      email: t.deptVerificationEmail,
    },
    { id: 'vip', title: t.deptVipTitle, body: t.deptVipBody, email: t.deptVipEmail },
  ];
}

function HeroRightDecoration({ patternId }: { patternId: string }) {
  return (
    <div
      className="pointer-events-none relative hidden h-[min(100%,320px)] min-h-[200px] w-full max-w-[min(100%,440px)] select-none opacity-[0.22] lg:block"
      aria-hidden
    >
      <svg className="absolute inset-0 h-full w-full text-foreground" fill="none" viewBox="0 0 400 320">
        <defs>
          <pattern id={patternId} width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" stroke="currentColor" strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
          </pattern>
          <radialGradient id={`${patternId}-fade`} cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.09" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId}-fade)`} />
        <rect x="0" y="0" width="100%" height="100%" fill={`url(#${patternId})`} />
        <circle cx="78%" cy="22%" r="120" fill="currentColor" fillOpacity="0.03" />
        <circle cx="92%" cy="70%" r="72" fill="currentColor" fillOpacity="0.04" />
      </svg>
    </div>
  );
}

function PrimaryContactCard({
  featured,
  children,
  status,
  ctaHref,
  ctaLabel,
}: {
  featured?: boolean;
  children: ReactNode;
  status: string;
  ctaHref: string;
  ctaLabel: string;
}) {
  return (
    <div
      className={cn(
        'group/primary flex flex-col rounded-2xl border bg-white p-6 md:p-7',
        featured
          ? 'border-black/[0.1] shadow-[0_8px_32px_rgba(0,0,0,0.07),0_2px_8px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,1)] ring-1 ring-black/[0.04]'
          : 'border-black/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.055),0_1px_0_rgba(0,0,0,0.04)]',
        CARD_HOVER,
        'hover:-translate-y-1',
        featured
          ? 'hover:shadow-[0_24px_56px_rgba(0,0,0,0.11),0_8px_20px_rgba(0,0,0,0.06)]'
          : 'hover:shadow-[0_20px_48px_rgba(0,0,0,0.095),0_4px_14px_rgba(0,0,0,0.05)]',
      )}
    >
      <div className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/primary:translate-x-0.5 motion-reduce:group-hover/primary:translate-x-0">
        {children}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-5">
        <p className="max-w-[14rem] text-[0.6875rem] font-medium leading-snug tracking-wide text-foreground/45">
          {status}
        </p>
        <a
          href={ctaHref}
          className="group/cta inline-flex shrink-0 items-center gap-1 text-[0.8125rem] font-semibold tracking-tight text-foreground/75 transition-colors duration-200 hover:text-foreground"
        >
          <span className="border-b border-transparent pb-px transition-[border-color,transform] duration-200 group-hover/cta:border-foreground/25">
            {ctaLabel}
          </span>
          <ArrowRight
            className="size-3.5 text-foreground/40 transition-transform duration-200 ease-out group-hover/cta:translate-x-0.5 group-hover/cta:text-foreground/55"
            aria-hidden
          />
        </a>
      </div>
    </div>
  );
}

function PrimaryContactSlot({
  label,
  hint,
  icon: Icon,
  children,
}: {
  label: string;
  hint: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-4">
      <span className={ICON_WRAP_PRIMARY}>
        <Icon className="size-[1.125rem] stroke-[1.5]" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-foreground/45">
          {label}
        </p>
        <div className="mt-2 text-[1.0625rem] font-medium leading-snug text-foreground md:text-[1.125rem]">
          {children}
        </div>
        <p className="mt-2.5 text-[0.8125rem] leading-relaxed text-foreground/70 md:text-[0.875rem]">{hint}</p>
      </div>
    </div>
  );
}

function DepartmentCard({ title, body, email }: Pick<ContactDepartment, 'title' | 'body' | 'email'>) {
  return (
    <div
      className={cn(
        'group relative flex flex-col gap-1.5 overflow-hidden rounded-lg border border-black/[0.06] bg-white/70 px-4 py-3.5 md:px-4 md:py-4',
        'shadow-[0_1px_0_rgba(0,0,0,0.03)]',
        CARD_HOVER,
        'hover:-translate-y-px hover:border-black/[0.09] hover:bg-white hover:shadow-[0_8px_24px_rgba(0,0,0,0.045)]',
      )}
    >
      <span
        className="pointer-events-none absolute inset-x-4 top-0 h-px origin-left scale-x-0 bg-foreground/20 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:group-hover:scale-x-0"
        aria-hidden
      />
      <span
        className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-br from-white/0 via-white/0 to-black/[0.02] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        aria-hidden
      />
      <h3 className="relative font-heading text-[0.875rem] font-semibold leading-snug text-foreground md:text-[0.9375rem]">
        {title}
      </h3>
      <p className="relative text-[0.8125rem] leading-relaxed text-foreground/70">{body}</p>
      <a
        href={`mailto:${email}`}
        className="relative mt-1.5 inline-flex w-fit max-w-full items-center gap-1.5 break-all text-[0.8125rem] font-medium text-foreground/85 underline decoration-foreground/18 underline-offset-[3px] transition-colors hover:text-foreground hover:decoration-foreground/30 md:text-sm"
      >
        <Mail
          className="size-3.5 shrink-0 text-foreground/40 transition-colors group-hover:text-foreground/50"
          aria-hidden
        />
        {email}
      </a>
    </div>
  );
}

function DepartmentsPanel({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-12 md:mt-14 lg:mt-16" aria-labelledby="contacts-departments-heading">
      <h2
        id="contacts-departments-heading"
        className="font-heading text-base font-semibold tracking-tight text-foreground/85 md:text-lg"
      >
        {heading}
      </h2>
      <div className="mt-5 rounded-2xl border border-black/[0.08] bg-white/40 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_2px_rgba(0,0,0,0.02)] md:mt-6 md:p-5 lg:p-6">
        {children}
      </div>
    </section>
  );
}

function DepartmentsGrid({
  items,
  emptyMessage,
}: {
  items: ContactDepartment[];
  emptyMessage: string;
}) {
  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-sm leading-relaxed text-foreground/45 md:py-8">{emptyMessage}</p>
    );
  }
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3">
      {items.map((d, i) => (
        <DepartmentCard
          key={d.id ?? d.email ?? `dept-${i}`}
          title={d.title}
          body={d.body}
          email={d.email}
        />
      ))}
    </div>
  );
}

function DepartmentsBody({
  isLoading,
  items,
  emptyMessage,
}: {
  isLoading?: boolean;
  items: ContactDepartment[];
  emptyMessage: string;
}) {
  if (isLoading) {
    return (
      <div
        className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3"
        aria-busy="true"
        aria-live="polite"
        aria-label="Loading departments"
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="h-[7.5rem] animate-pulse rounded-lg border border-black/[0.05] bg-black/[0.03] motion-reduce:animate-none"
          />
        ))}
      </div>
    );
  }
  return <DepartmentsGrid items={items} emptyMessage={emptyMessage} />;
}

export function ContactsPage({
  language,
  departments: departmentsProp,
  isLoadingDepartments = false,
}: ContactsPageProps) {
  const heroPatternId = useId().replace(/:/g, '');
  const t = translations[language]?.contactsPage ?? translations.en.contactsPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';
  const ariaLabel = translations[language]?.breadcrumb?.ariaLabel;

  const departments =
    departmentsProp !== undefined && departmentsProp !== null
      ? departmentsProp
      : buildDepartmentsFromTranslations(t);

  const mailtoPrimary = `mailto:${t.primaryEmail}`;
  const mailtoPhoneTopic = `mailto:${t.primaryEmail}?subject=${encodeURIComponent('Phone inquiry')}`;

  return (
    <main className="min-h-screen bg-[#f2f2f0] text-foreground">
      <section className="relative overflow-hidden border-b border-black/[0.06] bg-[#fafaf9]">
        {/* Base + layered radials (depth, no hue) */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white via-[#f9f9f8] to-[#ecebe8]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_100%_80%_at_0%_0%,rgba(0,0,0,0.045),transparent_55%),radial-gradient(ellipse_70%_60%_at_100%_20%,rgba(0,0,0,0.035),transparent_50%),radial-gradient(ellipse_55%_45%_at_50%_100%,rgba(0,0,0,0.03),transparent_45%)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_45%,rgba(255,255,255,0.65),transparent_42%)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35] mix-blend-multiply"
          style={{ backgroundImage: `url("${HERO_NOISE_DATA_URI}")` }}
          aria-hidden
        />

        <div
          className={cn(
            'relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between',
            CONTAINER_CLASS,
            'py-9 md:py-10 lg:py-12',
          )}
        >
          <div className="min-w-0 max-w-2xl flex-1">
            <div className="mb-4 [&_*]:!text-black/45 [&_a:hover]:!text-primary">
              <Breadcrumb
                embedded
                ariaLabel={ariaLabel}
                items={[
                  { label: menuHome, to: '/' },
                  { label: t.breadcrumbCurrent },
                ]}
              />
            </div>

            <h1 className="font-heading text-2xl font-light tracking-tight text-foreground md:text-3xl lg:text-[2rem] lg:leading-tight">
              {t.heroTitle}
            </h1>
            <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-foreground/70 md:text-base">
              {t.heroSubtitle}
            </p>
          </div>

          <HeroRightDecoration patternId={`contacts-hero-grid-${heroPatternId}`} />
        </div>
      </section>

      <div className={cn(CONTAINER_CLASS, 'border-b border-black/[0.04] bg-[#f7f7f5] py-10 md:py-11 lg:py-12')}>
        <p className="max-w-3xl text-[0.9375rem] leading-relaxed text-foreground/70 md:text-base">{t.intro}</p>

        <section className="mt-10 md:mt-12" aria-labelledby="contacts-primary-heading">
          <h2
            id="contacts-primary-heading"
            className="font-heading text-lg font-semibold tracking-tight text-foreground md:text-xl"
          >
            {t.primaryHeading}
          </h2>

          <div className="mt-5 grid gap-5 sm:mt-6 sm:grid-cols-2 sm:gap-6 lg:gap-7">
            <PrimaryContactCard
              status={t.primaryCardStatus}
              ctaHref={mailtoPhoneTopic}
              ctaLabel={t.primaryCardCta}
            >
              <PrimaryContactSlot label={t.phoneLabel} hint={t.phoneHint} icon={Phone}>
                <span className="font-mono tabular-nums tracking-tight">{t.phoneValue}</span>
              </PrimaryContactSlot>
            </PrimaryContactCard>

            <PrimaryContactCard
              featured
              status={t.primaryCardStatus}
              ctaHref={mailtoPrimary}
              ctaLabel={t.primaryCardCta}
            >
              <PrimaryContactSlot label={t.emailLabel} hint={t.emailHint} icon={Mail}>
                <a
                  href={mailtoPrimary}
                  className="inline-block break-all text-foreground underline decoration-foreground/22 underline-offset-[3px] transition-colors hover:decoration-foreground/40"
                >
                  {t.primaryEmail}
                </a>
              </PrimaryContactSlot>
            </PrimaryContactCard>
          </div>
        </section>

        <DepartmentsPanel heading={t.departmentsHeading}>
          <DepartmentsBody
            isLoading={isLoadingDepartments}
            items={departments}
            emptyMessage={t.departmentsEmpty}
          />
        </DepartmentsPanel>
      </div>
    </main>
  );
}

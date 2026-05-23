import type { ReactNode } from 'react';
import { useId } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import type { Language } from '../App';
import { CONTACT_INFO } from '../data/contactInfo';
import { translations } from '../translations';
import { CONTAINER_CLASS } from '../config/layout';
import { Breadcrumb } from './Breadcrumb';
import { cn } from './ui/utils';

export type ContactDepartment = {
  id?: string;
  title: string;
  body: string;
  email: string;
};

export type ContactsPageProps = {
  language: Language;
  departments?: ContactDepartment[] | null;
  isLoadingDepartments?: boolean;
};

const CARD_HOVER = 'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]';

const ICON_WRAP_PRIMARY = 
  'flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/10 bg-gradient-to-br from-white to-primary/[0.03] text-primary shadow-[0_2px_10px_rgba(0,0,0,0.02),inset_0_1px_0_rgba(255,255,255,1)]';

const CONTACTS_HERO_IMAGE = '/images/contacts-page/contacts-hero-office.webp';

function buildDepartmentsFromTranslations(
  t: (typeof translations)['en']['contactsPage'],
): ContactDepartment[] {
  return [
    { id: 'trading', title: t.deptTradingTitle, body: t.deptTradingBody, email: CONTACT_INFO.departments.trading },
    { id: 'finance', title: t.deptFinanceTitle, body: t.deptFinanceBody, email: CONTACT_INFO.departments.finance },
    { id: 'legal', title: t.deptLegalTitle, body: t.deptLegalBody, email: CONTACT_INFO.departments.legal },
    { id: 'support', title: t.deptSupportTitle, body: t.deptSupportBody, email: CONTACT_INFO.departments.support },
    { id: 'verification', title: t.deptVerificationTitle, body: t.deptVerificationBody, email: CONTACT_INFO.departments.verification },
    { id: 'vip', title: t.deptVipTitle, body: t.deptVipBody, email: CONTACT_INFO.departments.vip },
  ];
}

function HeroRightDecoration({ patternId }: { patternId: string }) {
  return (
    <div className="pointer-events-none relative hidden h-[min(100%,320px)] min-h-[200px] w-full max-w-[min(100%,440px)] select-none opacity-[0.22] lg:block" aria-hidden>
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
        'group/primary flex flex-col rounded-[2.25rem] border p-8 md:p-10 relative overflow-hidden',
        featured
          ? 'border-transparent bg-white shadow-[0_20px_50px_rgba(0,0,0,0.04)] group-hover/primary:border-black/[0.06]'
          : 'border-black/[0.06] bg-white/80 backdrop-blur-sm shadow-[0_10px_30px_rgba(0,0,0,0.02)]',
        CARD_HOVER,
        'hover:-translate-y-1.5',
        featured ? 'hover:shadow-[0_30px_70px_rgba(0,0,0,0.08)]' : 'hover:shadow-[0_25px_60px_rgba(0,0,0,0.06)] hover:bg-white',
      )}
    >
      {featured && <div className="absolute -right-10 -top-10 size-40 rounded-full bg-primary/[0.03] blur-3xl pointer-events-none" />}
      <div className="relative z-10 transition-transform duration-500 group-hover/primary:translate-x-1">{children}</div>
      <div className="mt-8 flex flex-wrap items-center justify-end gap-4 border-t border-black/[0.05] pt-6 relative z-10">
        <div className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-green-500 animate-pulse" />
        </div>
        <a href={ctaHref} className="group/cta inline-flex items-center gap-2 text-[13px] font-bold tracking-tight text-primary transition-all duration-300">
          <span className="border-b border-primary/0 pb-px group-hover/cta:border-primary/40">{ctaLabel}</span>
          <ArrowRight className="size-4 transition-transform duration-300 group-hover/cta:translate-x-1" />
        </a>
      </div>
    </div>
  );
}

function PrimaryContactSlot({ label, hint, icon: Icon, children }: { label: string; hint: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex items-start gap-5">
      <span className={ICON_WRAP_PRIMARY}>
        <Icon className="size-[1.25rem] stroke-[1.5]" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary/60">{label}</p>
        <div className="mt-2 text-[1.125rem] font-medium leading-snug text-[#1f2933] md:text-[1.25rem]">{children}</div>
        <p className="mt-2 text-[0.875rem] leading-relaxed text-foreground/60">{hint}</p>
      </div>
    </div>
  );
}

function DepartmentCard({ title, body, email }: Pick<ContactDepartment, 'title' | 'body' | 'email'>) {
  return (
    <div className={cn('group relative flex flex-col gap-2 overflow-hidden rounded-[1.5rem] border border-black/[0.05] bg-white/50 p-6 md:p-7', CARD_HOVER, 'hover:-translate-y-1 hover:border-primary/20 hover:bg-white hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)]')}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.01] via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <h3 className="relative font-heading text-[16px] font-semibold tracking-tight text-[#1f2933] group-hover:text-primary transition-colors duration-300">{title}</h3>
      <p className="relative text-[14px] leading-[1.6] text-foreground/60">{body}</p>
      <a href={`mailto:${email}`} className="relative mt-auto pt-4 inline-flex items-center gap-2 text-[13px] font-medium text-foreground/40 transition-colors hover:text-primary">
        <div className="flex size-7 items-center justify-center rounded-lg bg-black/[0.03] group-hover:bg-primary/[0.08] transition-colors"><Mail className="size-3.5" /></div>
        <span className="truncate border-b border-transparent group-hover:border-primary/20">{email}</span>
      </a>
    </div>
  );
}

function DepartmentsPanel({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="mt-20 lg:mt-24">
      <div className="flex items-center gap-4 mb-8">
        <h2 className="font-heading text-xl font-light tracking-tight text-[#1f2933] md:text-2xl">{heading}</h2>
        <div className="h-px flex-1 bg-gradient-to-r from-black/[0.08] to-transparent" />
      </div>
      <div className="rounded-[2.5rem] border border-black/[0.03] bg-black/[0.01] p-3 md:p-4">{children}</div>
    </section>
  );
}

function DepartmentsBody({ isLoading, items, emptyMessage }: { isLoading?: boolean; items: ContactDepartment[]; emptyMessage: string }) {
  if (isLoading) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-[140px] animate-pulse rounded-[1.5rem] border border-black/[0.05] bg-black/[0.02]" />
        ))}
      </div>
    );
  }
  if (items.length === 0) return <p className="py-10 text-center text-sm text-foreground/40">{emptyMessage}</p>;
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((d, i) => <DepartmentCard key={d.id ?? d.email ?? i} title={d.title} body={d.body} email={d.email} />)}
    </div>
  );
}

export function ContactsPage({ language, departments: departmentsProp, isLoadingDepartments = false }: ContactsPageProps) {
  const heroPatternId = useId().replace(/:/g, '');
  const t = translations[language]?.contactsPage ?? translations.en.contactsPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';
  const ariaLabel = translations[language]?.breadcrumb?.ariaLabel;
  const departments = departmentsProp ?? buildDepartmentsFromTranslations(t);

  const mailtoPrimary = `mailto:${CONTACT_INFO.primaryEmail}`;
  const mailtoPhoneTopic = `mailto:${CONTACT_INFO.primaryEmail}?subject=${encodeURIComponent('Phone inquiry')}`;

  return (
    <main className="min-h-screen bg-light-section text-foreground">
      <section className="relative overflow-hidden border-b border-black/[0.06] bg-light-section">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <img
            src={CONTACTS_HERO_IMAGE}
            alt=""
            className="
              h-full w-full object-cover
              object-[60%_50%]
              md:object-[62%_52%]
              lg:object-[58%_50%]
              xl:object-[55%_50%]
              2xl:object-[52%_40%]
              brightness-[0.97] contrast-[1.08]
            "
            {...({ fetchpriority: 'high' } as Record<string, string>)}
            decoding="async"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-white/20" aria-hidden />

        <div className={cn('relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between', CONTAINER_CLASS, 'min-h-[340px] py-10 md:min-h-[400px] md:py-12 lg:min-h-[440px]')}>
          <div className="min-w-0 max-w-xl flex-1 relative">
            <div className="absolute inset-[-16px] md:inset-[-20px] rounded-2xl bg-white/65 backdrop-blur-[2px] border border-white/60" />
            <div className="relative z-10">
              <div className="mb-4 [&_*]:!text-black/50 [&_a:hover]:!text-primary">
                <Breadcrumb embedded ariaLabel={ariaLabel} items={[{ label: menuHome, to: '/' }, { label: t.breadcrumbCurrent }]} />
              </div>
              <h1 className="font-heading text-2xl md:text-3xl lg:text-[2.1rem] font-light tracking-tight text-[#1f2933]">{t.heroTitle}</h1>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-[#1f2933]/70">{t.heroSubtitle}</p>
            </div>
          </div>
          <HeroRightDecoration patternId={`contacts-hero-grid-${heroPatternId}`} />
        </div>
      </section>

      <div className={cn(CONTAINER_CLASS, 'border-b border-black/[0.04] bg-light-section py-10 md:py-11 lg:py-12')}>
        <p className="max-w-3xl text-[0.9375rem] leading-relaxed text-foreground/70">{t.intro}</p>

        <section className="mt-10 md:mt-12" aria-labelledby="contacts-primary-heading">
          <div className="flex items-center gap-4 mb-8">
            <h2 id="contacts-primary-heading" className="font-heading text-lg font-semibold tracking-tight text-[#1f2933] md:text-xl">{t.primaryHeading}</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-black/[0.08] to-transparent" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:gap-8">
            <PrimaryContactCard status={t.primaryCardStatus} ctaHref={mailtoPhoneTopic} ctaLabel={t.primaryCardCta}>
              <PrimaryContactSlot label={t.phoneLabel} hint={t.phoneHint} icon={Phone}>
                <span className="font-mono tabular-nums tracking-tight">{CONTACT_INFO.phone}</span>
              </PrimaryContactSlot>
            </PrimaryContactCard>

            <PrimaryContactCard featured status={t.primaryCardStatus} ctaHref={mailtoPrimary} ctaLabel={t.primaryCardCta}>
              <PrimaryContactSlot label={t.emailLabel} hint={t.emailHint} icon={Mail}>
                <a href={mailtoPrimary} className="inline-block text-primary underline decoration-primary/20 underline-offset-[4px] transition-colors hover:decoration-primary/40">{CONTACT_INFO.primaryEmail}</a>
              </PrimaryContactSlot>
            </PrimaryContactCard>
          </div>
        </section>

        <DepartmentsPanel heading={t.departmentsHeading}>
          <DepartmentsBody isLoading={isLoadingDepartments} items={departments} emptyMessage={t.departmentsEmpty} />
        </DepartmentsPanel>
      </div>
    </main>
  );
}
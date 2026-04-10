import type { ReactNode } from 'react';
import type { Language } from '../App';
import { translations } from '../translations';
import { CONTAINER_CLASS } from '../config/layout';
import { Breadcrumb } from './Breadcrumb';
import { cn } from './ui/utils';
import { Mail, Phone } from 'lucide-react';

export type ContactsPageProps = {
  language: Language;
};

function ContactCard({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-black/[0.06] bg-white/90 px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.04)] backdrop-blur-sm transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] md:px-5 md:py-4',
        className,
      )}
    >
      {children}
    </div>
  );
}

function DeptCard({
  title,
  body,
  email,
}: {
  title: string;
  body: string;
  email: string;
}) {
  return (
    <ContactCard className="flex flex-col gap-2">
      <h3 className="font-heading text-[0.9375rem] font-semibold leading-snug text-foreground md:text-base">
        {title}
      </h3>
      <p className="text-[0.8125rem] leading-relaxed text-muted-foreground md:text-[0.875rem]">
        {body}
      </p>
      <a
        href={`mailto:${email}`}
        className="mt-1 inline-flex w-fit max-w-full items-center gap-1.5 break-all text-[0.8125rem] font-medium text-primary underline decoration-primary/35 underline-offset-2 transition-colors hover:text-primaryHover hover:decoration-primary md:text-sm"
      >
        <Mail className="size-3.5 shrink-0 opacity-70" aria-hidden />
        {email}
      </a>
    </ContactCard>
  );
}

export function ContactsPage({ language }: ContactsPageProps) {
  const t = translations[language]?.contactsPage ?? translations.en.contactsPage;
  const menuHome = translations[language]?.nav?.menu?.home ?? 'Home';
  const ariaLabel = translations[language]?.breadcrumb?.ariaLabel;

  const departments = [
    {
      title: t.deptTradingTitle,
      body: t.deptTradingBody,
      email: t.deptTradingEmail,
    },
    {
      title: t.deptFinanceTitle,
      body: t.deptFinanceBody,
      email: t.deptFinanceEmail,
    },
    {
      title: t.deptLegalTitle,
      body: t.deptLegalBody,
      email: t.deptLegalEmail,
    },
    {
      title: t.deptSupportTitle,
      body: t.deptSupportBody,
      email: t.deptSupportEmail,
    },
    {
      title: t.deptVerificationTitle,
      body: t.deptVerificationBody,
      email: t.deptVerificationEmail,
    },
    {
      title: t.deptVipTitle,
      body: t.deptVipBody,
      email: t.deptVipEmail,
    },
  ] as const;

  return (
    <main className="min-h-screen bg-[#FAFAF9] text-foreground">
      <section className="relative overflow-hidden border-b border-black/[0.05]">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#f6f7f8] via-white to-[#eceff3]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.55] bg-[radial-gradient(ellipse_90%_60%_at_100%_0%,rgba(16,185,129,0.07),transparent_50%),radial-gradient(ellipse_70%_50%_at_0%_100%,rgba(59,130,246,0.05),transparent_45%)]"
          aria-hidden
        />

        <div className={cn('relative z-10', CONTAINER_CLASS, 'py-8 md:py-10 lg:py-11')}>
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
          <p className="mt-3 max-w-2xl text-[0.9375rem] leading-relaxed text-muted-foreground md:text-base md:leading-relaxed">
            {t.heroSubtitle}
          </p>
        </div>
      </section>

      <div className={cn(CONTAINER_CLASS, 'py-8 md:py-9 lg:py-10')}>
        <p className="max-w-3xl text-[0.9375rem] leading-relaxed text-foreground/90 md:text-base">
          {t.intro}
        </p>

        <h2 className="font-heading mt-8 text-lg font-semibold tracking-tight text-foreground md:mt-9 md:text-xl">
          {t.primaryHeading}
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 sm:gap-4">
          <ContactCard>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/[0.08] text-primary">
                <Phone className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t.phoneLabel}
                </p>
                <p className="mt-1 font-mono text-[0.9375rem] font-medium text-foreground md:text-base">
                  {t.phoneValue}
                </p>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground md:text-[0.875rem]">
                  {t.phoneHint}
                </p>
              </div>
            </div>
          </ContactCard>

          <ContactCard>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/[0.08] text-primary">
                <Mail className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t.emailLabel}
                </p>
                <a
                  href={`mailto:${t.primaryEmail}`}
                  className="mt-1 inline-block break-all text-[0.9375rem] font-medium text-primary underline decoration-primary/35 underline-offset-2 transition-colors hover:text-primaryHover md:text-base"
                >
                  {t.primaryEmail}
                </a>
                <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted-foreground md:text-[0.875rem]">
                  {t.emailHint}
                </p>
              </div>
            </div>
          </ContactCard>
        </div>

        <h2 className="font-heading mt-9 text-lg font-semibold tracking-tight text-foreground md:mt-10 md:text-xl">
          {t.departmentsHeading}
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3 xl:gap-4">
          {departments.map((d) => (
            <DeptCard key={d.email} title={d.title} body={d.body} email={d.email} />
          ))}
        </div>
      </div>
    </main>
  );
}

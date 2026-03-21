import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Language } from '../App';
import { translations } from '../translations';
import { getNavItems } from '../config/nav';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from './ui/accordion';
import { ChevronDown } from 'lucide-react';
import { openLanguageSidebar } from '../utils/openLanguageSidebar';

interface FooterProps {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LANGUAGES: { code: Language; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'ru', name: 'Русский' },
  { code: 'es', name: 'Español' },
  { code: 'pl', name: 'Polski' },
];

import { CONTAINER_CLASS } from '../config/layout';
import { PrivacyLegalIcon } from './PrivacyLegalIcon';
import { runMobileNavSweep } from '../utils/runMobileNavSweep';

const FOOTER_MOBILE_ACCORDION_TRIGGER_CLASS =
  'footer-mobile-accordion-trigger relative flex w-full flex-1 items-center gap-3 overflow-hidden border-b border-primary/20 py-4 pr-0.5 text-left text-sm font-medium text-foreground outline-none transition-colors duration-300 ease-out hover:bg-neutral-200/25 hover:text-primary hover:no-underline focus-visible:bg-neutral-200/20 focus-visible:ring-2 focus-visible:ring-ring [&[data-state=open]>svg]:rotate-180';

const LEGAL_LINKS = [
  { key: 'cookieDeclaration', href: '/cookie-declaration/' },
  { key: 'tradingRiskWarning', href: '/retail_risk_warning/' },
  { key: 'gdprCompliance', href: '/gdpr/' },
  { key: 'documentCentre', href: '/documents/' },
  { key: 'sitemap', href: '/sitemap/' },
  { key: 'commissions', href: '/files/cost-and-charges-disclosure-document_ext/' },
] as const;

export function Footer({ language, setLanguage }: FooterProps) {
  const t = translations[language]?.footer ?? translations['en'].footer;
  const navItems = getNavItems(language);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <footer className="bg-footer-bg pt-8 pb-12 xl:pt-12 xl:pb-14">
      <div className={CONTAINER_CLASS}>
        {/* Top block: Logo, address, language */}
        <div className="mb-5 flex w-full flex-wrap items-center justify-between gap-6 border-b border-footer-border pb-5 md:mb-0 md:border-none lg:pb-10 xl:flex-nowrap">
          <div className="shrink-0">
            <Link to="/" aria-label="Frontegra Strategies — home">
              <img
                src="/icons/frontegra-footer-logo.svg"
                alt="Frontegra Strategies"
                loading="lazy"
                className="h-20 w-auto -ml-2.5"
              />
            </Link>
          </div>
          <div className="order-2 flex w-full grow md:order-4 xl:order-2 xl:w-auto xl:justify-center">
            <p className="font-sans text-[0.9375rem] font-light leading-normal text-muted-foreground xl:text-[15px] 2xl:text-[15px] [&_a]:text-foreground [&_a]:hover:text-primary">
              {t.address}
            </p>
          </div>
          <div className="order-3 shrink-0" ref={langRef}>
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (window.innerWidth < 640) {
                    openLanguageSidebar();
                  } else {
                    setLangOpen((v) => !v);
                  }
                }}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[6px] py-4 px-3 text-[15px] font-medium leading-6 text-foreground transition-colors duration-200 ease-out outline-none hover:bg-accent/10 hover:text-accent focus-visible:bg-accent/10 focus-visible:text-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4"
                aria-expanded={langOpen}
                aria-haspopup="listbox"
              >
                {LANGUAGES.find((l) => l.code === language)?.name}
                <ChevronDown className={`size-4 shrink-0 transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`} />
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full z-20 mt-1 min-w-[140px] rounded-md border border-border bg-background py-1 shadow-lg">
                  {LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        setLanguage(lang.code);
                        setLangOpen(false);
                      }}
                      className="block w-full px-4 py-2 text-left text-sm text-foreground transition-colors duration-200 ease-out hover:bg-accent/10 hover:text-primary"
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Links block: accordion on mobile, grid on desktop */}
        <div className="mb-8 border-b border-footer-border pb-8">
          {/* Mobile: single accordion */}
          <Accordion type="single" collapsible className="mb-5 sm:hidden">
            {navItems.map((item) => (
              <AccordionItem key={item.id} className="border-0" value={item.id}>
                {item.href && !item.children?.length ? (
                  <a
                    href={item.href}
                    className="relative block overflow-hidden border-b border-primary/20 py-4 text-sm font-medium text-foreground transition-colors duration-300 ease-out hover:bg-neutral-200/25 hover:text-primary hover:underline focus-visible:bg-neutral-200/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={(e) => runMobileNavSweep(e.currentTarget)}
                  >
                    <span className="relative z-[1]">{item.label}</span>
                    <span className="sidebar-mobile-nav-trigger-sweep" aria-hidden />
                  </a>
                ) : (
                  <>
                <AccordionTrigger className={FOOTER_MOBILE_ACCORDION_TRIGGER_CLASS}>
                  <span className="relative z-[1] min-w-0 flex-1 text-left">{item.label}</span>
                  <span className="sidebar-mobile-nav-trigger-sweep" aria-hidden />
                </AccordionTrigger>
                <AccordionContent>
                  <ul>
                    {(item.children ?? []).map((child, i) => (
                      <li key={i}>
                        <a
                          href={child.href}
                          className="block py-1 text-xs font-extralight leading-[160%] text-muted-foreground/80 hover:text-primary xl:text-[0.8125rem]"
                        >
                          {child.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
                  </>
                )}
              </AccordionItem>
            ))}
          </Accordion>

          {/* Desktop: grid — equal columns */}
          <div className="mb-5 hidden grid-cols-2 gap-6 sm:grid md:grid-cols-3 lg:grid-cols-5">
            {navItems.map((item) => (
              <div key={item.id}>
                {item.href && !item.children?.length ? (
                  <a
                    href={item.href}
                    className="block font-sans text-sm font-medium leading-relaxed text-foreground transition-colors hover:text-primary 2xl:text-[0.9375rem]"
                  >
                    {item.label}
                  </a>
                ) : (
                  <>
                <p className="mb-3 font-sans text-sm font-medium leading-relaxed text-foreground 2xl:text-[0.9375rem]">
                  {item.label}
                </p>
                  <ul className="space-y-1">
                    {(item.children ?? []).map((child, i) => (
                      <li key={i}>
                        <a
                          href={child.href}
                          className="block text-xs font-extralight leading-[160%] text-muted-foreground/80 transition-colors hover:text-primary xl:text-[0.8125rem]"
                        >
                          {child.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
                )}
              </div>
            ))}
          </div>

        </div>

        {/* Bottom block */}
        <div className="flex flex-col gap-6 sm:gap-8 lg:flex-row lg:flex-wrap">
          <div className="min-w-0 flex-1 text-footer-text">
            <p className="mb-1.5 font-sans text-xs font-light leading-relaxed">
              {t.copyright}
            </p>
            <p className="font-sans text-xs font-light leading-relaxed">
              Cyprus
              <br />
              EXT LTD is incorporated as a Limited Liability Company under Cyprus law, with the registration number HE 293592.
              <br />
              EXT LTD has established a Representative Office in the DIFC-UAE Region — EXT Limited (DIFC Representative Office) — License Number: CL7447
              <br />
              EXT LTD is authorised to provide the Investment Services by CySEC. License No.: 165/12.
              <br />
              <br />
              EXT LTD is subject to the rules and regulations of the Financial Conduct Authority (FRN: 589898). As an EEA authorised firm holding FCA SRO status, EXT LTD operates in the UK for a limited period to carry on activities which are necessary for the performance of pre-existing contracts. Details are available on the Financial Conduct Authority’s website.
            </p>
          </div>

          <div className="flex shrink-0 items-start justify-center text-footer-text opacity-80 lg:justify-start">
            <PrivacyLegalIcon className="w-[60px] sm:w-[70px] aspect-[256/199]" />
          </div>

          <div className="min-w-0 flex-1 text-footer-text">
            <p className="font-sans text-xs font-light leading-relaxed">
              Frontegra is a broker for professionals. Direct access to over 50 financial markets through one account.
              <br />
              <br />
              Any information contained on this website is provided to you for informational purposes only and should not be regarded as an offer or solicitation of an offer to buy or sell any investments or related services that may be referenced here.
              <br />
              Investing in certain instruments, including stocks, options, futures, foreign currencies, and bonds involve a high level of risk. Trading on margin comes with substantial risk as well. You must be aware of these risks before opening an account to trade. The income you may get from online investing may go down as well as up.
              <br />
              <br />
              Dear Clients and Visitors! Since there is an abundance of fraud activity on the Internet (aiming to abuse the brand name and logo of Frontegra and other reputable investment companies) please make sure you match any mention of Frontegra with our legal name [EXT, XNT, etc.] Any other entities have no right to use the Frontegra logo as part of their branding. If you witness any unauthorised use of our brand on a third party website, please let us know at <a href="mailto:support@frontegra.com" className="text-footer-text hover:text-primary">support@frontegra.com</a> so that we can enact the necessary steps for removal.
            </p>
            <div className="mb-2 rounded-sm border border-border px-3 py-2">
              <p className="font-sans text-xs font-light leading-relaxed text-footer-text">
                EXT LTD is not onboarding clients who are residents of Russia, Singapore, the US, and certain other jurisdictions as determined by our internal policies.
              </p>
            </div>
            <div className="mb-4 rounded-sm border border-border px-3 py-2">
              <p className="font-sans text-xs font-light leading-relaxed text-footer-text">
                EXT LTD is not licensed, approved, registered or in any other way authorised or regulated by the Monetary Authority of Singapore.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom row: legal links + fraud warning — 1 flex container, 2 columns, left bottom */}
        <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4 sm:gap-y-1.5 lg:gap-x-5 xl:gap-x-6">
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 lg:gap-x-5 xl:gap-x-6">
            {LEGAL_LINKS.map(({ key, href }) => (
              <li key={key}>
                <a
                  href={href}
                  target={key === 'commissions' ? '_blank' : '_self'}
                  rel={key === 'commissions' ? 'noopener noreferrer' : undefined}
                  className="font-sans text-xs font-light leading-relaxed text-foreground transition-colors hover:text-primary"
                >
                  {(t.legal as Record<string, string>)?.[key] ?? key}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="/fraudulent-websites/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex shrink-0 items-center gap-1 font-sans text-xs font-light leading-relaxed text-foreground transition-colors hover:text-primary"
          >
            <img src="/warning-icon.svg" alt="" width={14} height={14} />
            {t.fraudWarning}
          </a>
        </div>
      </div>
    </footer>
  );
}

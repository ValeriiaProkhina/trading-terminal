import { type ReactNode, useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { X, Globe, ChevronRight, ArrowLeft } from 'lucide-react'
import { Language } from '../App'
import { translations } from '../translations'
import { getNavItems, type NavItemResolved } from '../config/nav'
import { ContactUsLeadForm } from './forms/ContactUsLeadForm'
import { OpenAccountLeadForm, OpenAccountDisclaimerFooter } from './forms/OpenAccountLeadForm'
import { LoginFormPanel } from './forms/LoginFormPanel'

type SidebarVariant = 'language' | 'get-started' | 'mobile' | 'login'

interface SidebarBaseProps {
  isOpen: boolean
  onClose: () => void
  variant: SidebarVariant
  onSwitchVariant?: (v: 'language' | 'get-started') => void
  /** For variant="language" */
  language?: Language
  setLanguage?: (lang: Language) => void
  languages?: { code: Language; name: string; icon?: ReactNode }[]
  t?: { logIn: string; getStarted: string; logout?: string; startTrading?: string; menu?: { back: string; home: string } }
  onLoginClick?: () => void
  onLoginSuccess?: (token: string, user: unknown) => void
  onOpenAccountRegisterSuccess?: (token: string, user: unknown) => void
  onSwitchToRegister?: () => void
  onStartTrading?: () => void
  onLogout?: () => void
  user?: unknown
}

const variantLabel: Record<SidebarVariant, string> = {
  language: 'Language',
  'get-started': 'Get Started',
  mobile: 'Menu',
  login: 'Log In',
}

export function Sidebar({
  isOpen,
  onClose,
  variant,
  onSwitchVariant,
  language,
  setLanguage,
  languages = [],
  t,
  onLoginClick,
  onLoginSuccess,
  onOpenAccountRegisterSuccess,
  onSwitchToRegister,
  onStartTrading,
  onLogout,
  user,
}: SidebarBaseProps) {
  return (
    <>
      {/* Overlay */}
      <div
        aria-hidden={!isOpen}
        className="fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ease-in-out"
        style={{
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
        onClick={onClose}
      />

      {/* Panel */}
      <aside
        aria-label={variantLabel[variant]}
        aria-hidden={!isOpen}
        className="fixed inset-y-0 right-0 z-50 flex h-full w-full flex-col bg-background shadow-2xl transition-transform duration-300 ease-in-out sm:w-sidebar"
        style={{
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-full flex-col">
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-6">
            {variant === 'mobile' ? (
              <Link to="/" className="flex items-center" aria-label="Home" onClick={onClose}>
                <img src="/icons/frontegra-logo.svg" alt="Frontegra Strategies" className="h-7 w-auto" />
              </Link>
            ) : (
              <span className="text-lg font-medium text-foreground">{variantLabel[variant]}</span>
            )}
            <button
              type="button"
              className="p-2 text-foreground transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Close"
              onClick={onClose}
            >
              <X className="size-6" aria-hidden />
            </button>
          </header>

          <div className="flex flex-1 flex-col overflow-y-auto">
            {variant === 'language' && (
              <SidebarLanguageContent
                language={language!}
                setLanguage={setLanguage!}
                languages={languages}
                onClose={onClose}
              />
            )}
            {variant === 'get-started' && (
              <SidebarGetStartedContent
                isOpen={isOpen}
                onClose={onClose}
                onLoginClick={onLoginClick}
                language={language ?? 'en'}
                onRegisterSuccess={onOpenAccountRegisterSuccess}
              />
            )}
            {variant === 'login' && onLoginSuccess && onSwitchToRegister && (
              <SidebarLoginContent
                language={language ?? 'en'}
                onClose={onClose}
                onLoginSuccess={onLoginSuccess}
                onSwitchToRegister={onSwitchToRegister}
                loginTitle={t?.logIn}
              />
            )}
            {variant === 'mobile' && (
              <SidebarMobileContent
                language={language ?? 'en'}
                languages={languages}
                t={t}
                onClose={onClose}
                onSwitchVariant={onSwitchVariant}
                onLoginClick={onLoginClick}
                onStartTrading={onStartTrading}
                onLogout={onLogout}
                user={user}
              />
            )}
          </div>
        </div>
      </aside>
    </>
  )
}

function SidebarMobileContent({
  language,
  languages = [],
  t,
  onClose,
  onSwitchVariant,
  onLoginClick,
  onStartTrading,
  onLogout,
  user,
}: {
  language: Language
  languages?: { code: Language; name: string; icon?: ReactNode }[]
  t?: { logIn: string; getStarted: string; logout?: string; startTrading?: string; menu?: { back: string; home: string } }
  onClose: () => void
  onSwitchVariant?: (v: 'language' | 'get-started') => void
  onLoginClick?: () => void
  onStartTrading?: () => void
  onLogout?: () => void
  user?: unknown
}) {
  const navItems = getNavItems(language)
  const [submenuParent, setSubmenuParent] = useState<NavItemResolved | null>(null)
  const navMenu = (translations[language] as { nav?: { menu?: { back: string; home: string } } })?.nav?.menu
  const backLabel = navMenu?.back ?? 'Back'
  const homeLabel = navMenu?.home ?? 'Home'
  const currentLanguageName = languages.find((l) => l.code === language)?.name ?? 'English'

  const goToSubmenu = useCallback((item: NavItemResolved) => {
    if (item.children?.length) setSubmenuParent(item)
  }, [])

  const goBack = useCallback(() => setSubmenuParent(null), [])

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && submenuParent) {
        goBack()
        e.stopPropagation()
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', onEsc, true)
    return () => window.removeEventListener('keydown', onEsc, true)
  }, [submenuParent, goBack])

  const handleLogin = () => {
    onClose()
    onLoginClick?.()
  }

  const isLevel1 = !!submenuParent

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Two panels: Level 0 (main) and Level 1 (submenu) — sliding animation */}
      <div
        className="flex flex-1 min-h-0 w-[200%] transition-transform duration-[250ms] ease-in-out"
        style={{ transform: isLevel1 ? 'translateX(-50%)' : 'translateX(0)' }}
        role="presentation"
      >
        {/* LEVEL 0 — Main menu */}
        <div className="flex h-full w-1/2 shrink-0 flex-col">
          <nav className="flex flex-1 flex-col min-h-0" aria-label="Main">
            {navItems.map((item) =>
              item.children?.length ? (
                <button
                  key={item.id}
                  type="button"
                  className="flex w-full items-center justify-between border-b border-border px-6 py-4 text-left text-[17px] font-medium text-text-primary transition-colors duration-200 ease-out hover:text-accent focus-visible:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  onClick={() => goToSubmenu(item)}
                  aria-expanded={submenuParent?.id === item.id}
                >
                  {item.label}
                  <ChevronRight className="size-5 shrink-0 text-muted-foreground/60" aria-hidden />
                </button>
              ) : (
                <a
                  key={item.id}
                  href={item.href ?? '#'}
                  className="flex w-full items-center justify-between border-b border-border px-6 py-4 text-left text-[17px] font-medium text-text-primary transition-colors duration-200 ease-out hover:text-accent focus-visible:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  onClick={(e) => {
                    e.preventDefault()
                    onClose()
                  }}
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <button
            type="button"
            className="mt-auto flex w-full items-center gap-2 border-t border-border px-6 py-4 text-left text-[15px] font-medium text-text-secondary transition-colors duration-200 ease-out hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            onClick={() => onSwitchVariant?.('language')}
          >
            <Globe className="size-4 shrink-0" aria-hidden />
            {currentLanguageName}
            <ChevronRight className="ml-auto size-4 opacity-50" aria-hidden />
          </button>
        </div>

        {/* LEVEL 1 — Submenu */}
        <div className="flex h-full w-1/2 shrink-0 flex-col">
          {submenuParent && (
            <>
              <div className="shrink-0 px-6 py-3 text-[13px] text-muted-foreground">
                {homeLabel} › Menu › {submenuParent.label}
              </div>
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <nav aria-label={submenuParent.label}>
                  {submenuParent.children!.map((child, i) =>
                    child.href.startsWith('/') ? (
                      <Link
                        key={i}
                        to={child.href}
                        className="flex w-full items-center border-b border-border px-6 py-4 text-left text-[17px] font-medium text-text-primary transition-colors duration-200 ease-out hover:text-accent focus-visible:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                        onClick={() => onClose()}
                      >
                        {child.label}
                      </Link>
                    ) : (
                      <a
                        key={i}
                        href={child.href}
                        className="flex w-full items-center border-b border-border px-6 py-4 text-left text-[17px] font-medium text-text-primary transition-colors duration-200 ease-out hover:text-accent focus-visible:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                        onClick={(e) => {
                          e.preventDefault()
                          onClose()
                        }}
                      >
                        {child.label}
                      </a>
                    )
                  )}
                </nav>
              </div>
              <button
                type="button"
                className="mt-auto flex w-full shrink-0 items-center gap-2 border-t border-border px-6 py-4 text-left text-[15px] font-medium text-primary transition-colors duration-200 ease-out hover:text-primary/80 focus-visible:text-primary/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                onClick={goBack}
                aria-label={backLabel}
              >
                <ArrowLeft className="size-5 shrink-0" aria-hidden />
                {backLabel}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Footer: Log In | Get Started — fixed at bottom */}
      <div className="flex h-16 w-full shrink-0 border-t border-border">
        {user ? (
          <>
            <button
              type="button"
              className="flex flex-1 items-center justify-center rounded-none bg-[#f3f4f6] text-[15px] font-semibold text-text-primary transition-colors duration-200 ease-out hover:bg-[#e5e7eb] focus-visible:bg-[#e5e7eb] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={() => { onClose(); onLogout?.() }}
            >
              {t?.logout ?? 'Log out'}
            </button>
            <button
              type="button"
              className="flex flex-1 items-center justify-center rounded-none bg-primary text-[15px] font-semibold text-white transition-colors duration-200 ease-out hover:bg-primary-active focus-visible:bg-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={() => { onClose(); onStartTrading?.() }}
            >
              {t?.startTrading ?? 'Start Trading'}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="flex flex-1 items-center justify-center rounded-none bg-[#f3f4f6] text-[15px] font-semibold text-text-primary transition-colors duration-200 ease-out hover:bg-[#e5e7eb] focus-visible:bg-[#e5e7eb] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={handleLogin}
            >
              {t?.logIn ?? 'Log In'}
            </button>
            <button
              type="button"
              className="flex flex-1 items-center justify-center rounded-none bg-primary text-[15px] font-semibold text-white transition-colors duration-200 ease-out hover:bg-primary-active focus-visible:bg-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={() => onSwitchVariant?.('get-started')}
            >
              {t?.getStarted ?? 'Get Started'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function SidebarLoginContent({
  language,
  onClose,
  onLoginSuccess,
  onSwitchToRegister,
  loginTitle,
}: {
  language: Language
  onClose: () => void
  onLoginSuccess: (token: string, user: unknown) => void
  onSwitchToRegister: () => void
  loginTitle?: string
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-8 py-6 lg:px-12">
      <h2 className="font-heading mb-6 text-2xl font-semibold tracking-tight text-foreground">
        {loginTitle ?? 'Log In'}
      </h2>
      <LoginFormPanel
        language={language}
        layout="sidebar"
        onSuccess={onLoginSuccess}
        onClose={onClose}
        onSwitchToRegister={() => {
          onClose()
          onSwitchToRegister()
        }}
      />
    </div>
  )
}

function SidebarLanguageContent({
  language,
  setLanguage,
  languages,
  onClose,
}: {
  language: Language
  setLanguage: (lang: Language) => void
  languages: { code: Language; name: string; icon?: ReactNode }[]
  onClose: () => void
}) {
  return (
    <div className="px-6 py-10">
      <h6 className="mb-3 p-0 text-[0.847em] font-normal leading-normal text-muted">
        Global
      </h6>
      <ul className="space-y-0">
        {languages.map((lang) => (
          <li key={lang.code}>
            <div className="border-b border-border p-0 text-text-secondary transition-colors hover:bg-transparent focus:bg-transparent">
              <button
                type="button"
                onClick={() => {
                  setLanguage(lang.code)
                  onClose()
                }}
                className={`flex w-full items-center gap-3 px-0 py-2 text-left text-inherit transition-colors hover:bg-transparent hover:font-semibold hover:text-text-primary focus:bg-transparent focus:font-semibold focus:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  language === lang.code ? 'font-semibold text-text-primary' : 'font-normal'
                }`}
              >
                {lang.icon ?? (
                  <span className="size-4 shrink-0 rounded-sm bg-muted/30" aria-hidden />
                )}
                {lang.name}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

type SidebarGetStartedView = 'default' | 'contact' | 'open-account'

function SidebarGetStartedContent({
  isOpen,
  onClose,
  onLoginClick,
  language,
  onRegisterSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onLoginClick?: () => void
  language: Language
  onRegisterSuccess?: (token: string, user: unknown) => void
}) {
  const [view, setView] = useState<SidebarGetStartedView>('default')

  useEffect(() => {
    if (!isOpen) setView('default')
  }, [isOpen])

  const backRow = (
    <button
      type="button"
      className="mb-4 flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      onClick={() => setView('default')}
    >
      <ArrowLeft className="size-4 shrink-0" aria-hidden />
      Back
    </button>
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {view === 'default' && (
        <div
          key="gs-default"
          className="animate-in fade-in slide-in-from-right-2 flex flex-1 flex-col duration-200 ease-out"
        >
          <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col px-8 pt-16 pb-10 lg:px-12">
            <h2 className="font-heading mb-8 text-[40px] font-light leading-tight tracking-tight text-textMain md:mb-10 xl:mb-12">
              Get Started
            </h2>
            <div className="space-y-4 py-2">
              <button
                type="button"
                className="group flex h-[56px] w-full items-center justify-center rounded-[6px] bg-primary text-primary-foreground shadow-xs transition-colors duration-200 ease-out hover:bg-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onClick={() => setView('contact')}
              >
                <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                  Contact Us
                </span>
                <ArrowHover />
              </button>
              <button
                type="button"
                className="group btn-base flex h-[59px] w-full items-center justify-center rounded-[6px] border-[1.5px] border-primary bg-transparent text-primary shadow-xs hover:border-primary-active hover:bg-primary/5 hover:text-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onClick={() => setView('open-account')}
              >
                <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                  Open Account
                </span>
                <ArrowHover />
              </button>
            </div>
          </div>
        </div>
      )}

      {view === 'contact' && (
        <div
          key="gs-contact"
          className="animate-in fade-in slide-in-from-right-2 flex min-h-0 flex-1 flex-col duration-200 ease-out"
        >
          <div className="shrink-0 border-b border-border/60 px-8 pt-6 pb-2 lg:px-12">
            {backRow}
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Contact Us</h2>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-8 py-4 lg:px-12">
            <ContactUsLeadForm
              idPrefix="sidebar-contact"
              selectContentZClass="z-[200]"
              afterSubmit={
                <p className="pt-3 text-center text-sm text-muted-foreground">
                  Ready to open an account?{' '}
                  <button
                    type="button"
                    className="font-medium text-primary underline-offset-2 transition-colors hover:text-primary-active hover:underline"
                    onClick={() => setView('open-account')}
                  >
                    Check out our application form →
                  </button>
                </p>
              }
            />
          </div>
        </div>
      )}

      {view === 'open-account' && (
        <div
          key="gs-open-account"
          className="animate-in fade-in slide-in-from-right-2 flex min-h-0 flex-1 flex-col duration-200 ease-out"
        >
          <div className="shrink-0 border-b border-border/60 px-8 pt-6 pb-2 lg:px-12">
            {backRow}
            <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground">Open Account</h2>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-8 py-4 lg:px-12">
            <OpenAccountLeadForm
              idPrefix="sidebar-open-account"
              selectContentZClass="z-[200]"
              language={language}
              onRegisterSuccess={onRegisterSuccess}
              afterSubmit={
                <p className="pt-3 text-center text-sm text-muted-foreground">
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="font-medium text-primary underline-offset-2 transition-colors hover:text-primary-active hover:underline"
                    onClick={() => {
                      onClose()
                      onLoginClick?.()
                    }}
                  >
                    Log In →
                  </button>
                </p>
              }
            />
          </div>
          <OpenAccountDisclaimerFooter />
        </div>
      )}
    </div>
  )
}

function ArrowHover() {
  return (
    <span className="btn-chevron-wrap btn-chevron-wrap-5">
      <span className="inline-flex btn-chevron-reveal">
        <svg
          className="size-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 8l4 4m0 0l-4 4m4-4H3"
          />
        </svg>
      </span>
    </span>
  )
}

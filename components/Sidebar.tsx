import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { X, Globe, ChevronRight, ArrowLeft } from 'lucide-react'
import { Language } from '../App'
import { translations } from '../translations'
import { getNavItems, type NavItemResolved } from '../config/nav'
import { ContactUsLeadForm } from './forms/ContactUsLeadForm'
import { OpenAccountLeadForm, OpenAccountDisclaimerFooter } from './forms/OpenAccountLeadForm'
import { AuthFlowContainer, type AuthStep } from './auth/AuthFlowContainer'
import { runMobileNavSweep } from '../utils/runMobileNavSweep'

const MOBILE_NAV_ITEM_CLASS =
  'sidebar-mobile-nav-trigger relative flex w-full cursor-pointer items-center overflow-hidden border-b border-primary/20 px-6 py-4 text-left text-[17px] font-medium text-text-primary outline-none transition-colors duration-300 ease-out hover:bg-neutral-200/25 focus-visible:bg-neutral-200/20 hover:text-accent focus-visible:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'

type SidebarVariant = 'language' | 'get-started' | 'mobile' | 'login'

/** Header chrome: back + close only; titles live in scrollable content. Mobile root uses center logo. */
export type SidebarHeaderState = {
  showBack: boolean
  onBack?: () => void
  /** Mobile root: logo centered */
  centerLogo?: boolean
}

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
  /** Клик «Open Account» в login-панели → переключает сайдбар на get-started/open-account */
  onOpenAccount?: () => void
  onStartTrading?: () => void
  onLogout?: () => void
  user?: unknown
  /** Direct open sub-panel for get-started variant */
  initialGetStartedView?: 'contact' | 'open-account'
}

const SidebarHeaderContext = createContext<((state: SidebarHeaderState) => void) | null>(null)

function usePublishSidebarHeader() {
  const publish = useContext(SidebarHeaderContext)
  if (!publish) {
    throw new Error('usePublishSidebarHeader must be used within SidebarPanel')
  }
  return publish
}

function getSidebarHeaderInitial(variant: SidebarVariant): SidebarHeaderState {
  switch (variant) {
    case 'mobile':
      return { showBack: false, centerLogo: true }
    default:
      return { showBack: false, centerLogo: false }
  }
}

function SidebarPanelHeader({
  header,
  onClose,
  backAriaLabel,
  homeAriaLabel,
}: {
  header: SidebarHeaderState
  onClose: () => void
  backAriaLabel: string
  homeAriaLabel: string
}) {
  const { showBack, onBack, centerLogo } = header

  return (
    <header className="sticky top-0 z-10 grid h-14 w-full shrink-0 grid-cols-3 items-center bg-background/95 px-6 backdrop-blur-md supports-[backdrop-filter]:bg-background/85">
      <div className="flex justify-start">
        {showBack && onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="cursor-pointer rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            aria-label={backAriaLabel}
          >
            <ArrowLeft className="size-5 shrink-0" aria-hidden />
          </button>
        ) : (
          <span className="inline-block w-9 shrink-0" aria-hidden />
        )}
      </div>

      <div className="flex min-w-0 justify-center">
        {centerLogo ? (
          <Link
            to="/"
            className="flex cursor-pointer items-center"
            aria-label={homeAriaLabel}
            onClick={onClose}
          >
            <img src="/icons/frontegra-logo.svg" alt="" className="h-[64px] w-auto" />
          </Link>
        ) : null}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          className="group cursor-pointer rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          aria-label="Close"
          onClick={onClose}
        >
          <X
            className="size-6 transition-transform duration-200 ease-out group-hover:rotate-90"
            aria-hidden
          />
        </button>
      </div>
    </header>
  )
}

/** Remounted when `variant` changes so header state resets without racing nested useLayoutEffect. */
function SidebarPanel({
  variant,
  onClose,
  onSwitchVariant,
  language,
  setLanguage,
  languages = [],
  t,
  onLoginClick,
  onLoginSuccess,
  onOpenAccountRegisterSuccess,
  onSwitchToRegister,
  onOpenAccount,
  onStartTrading,
  onLogout,
  user,
  isOpen,
  initialGetStartedView,
}: SidebarBaseProps) {
  const lang = language ?? 'en'
  const tr = translations[lang]
  const backAriaLabel = tr.nav.menu.back
  const homeAriaLabel = tr.nav.menu.home

  const [headerState, setHeaderState] = useState<SidebarHeaderState>(() => getSidebarHeaderInitial(variant))

  const publishHeader = useCallback((state: SidebarHeaderState) => {
    setHeaderState(state)
  }, [])

  return (
    <SidebarHeaderContext.Provider value={publishHeader}>
      <SidebarPanelHeader
        header={headerState}
        onClose={onClose}
        backAriaLabel={backAriaLabel}
        homeAriaLabel={homeAriaLabel}
      />

      <div className="flex min-h-0 flex-1 flex-col animate-in fade-in slide-in-from-right-6 duration-300 ease-out">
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
            language={lang}
            onRegisterSuccess={onOpenAccountRegisterSuccess}
            initialView={initialGetStartedView}
          />
        )}
        {variant === 'login' && onLoginSuccess && onSwitchToRegister && (
          <SidebarLoginContent
            language={lang}
            onClose={onClose}
            onLoginSuccess={onLoginSuccess}
            onSwitchToRegister={onSwitchToRegister}
            onOpenAccount={onOpenAccount}
            loginTitle={t?.logIn}
          />
        )}
        {variant === 'mobile' && (
          <SidebarMobileContent
            language={lang}
            languages={languages}
            t={t}
            onClose={onClose}
            onSwitchVariant={onSwitchVariant}
            onLoginClick={onLoginClick}
            onStartTrading={onStartTrading}
            onLogout={onLogout}
            user={user}
            isOpen={isOpen}
          />
        )}
      </div>
    </SidebarHeaderContext.Provider>
  )
}

export function Sidebar(props: SidebarBaseProps) {
  const { isOpen, onClose, variant } = props
  const lang = props.language ?? 'en'
  const tr = translations[lang]

  return (
    <>
      <div
        aria-hidden={!isOpen}
        className="fixed inset-0 z-[60] bg-black/40 transition-opacity duration-300 ease-out"
        style={{
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
        onClick={onClose}
      />

      <aside
        aria-label={tr.sidebar.menu}
        aria-hidden={!isOpen}
        className="fixed inset-y-0 right-0 z-[70] flex h-full w-full flex-col overflow-hidden bg-background shadow-[0_25px_50px_-12px_rgba(15,23,42,0.12),0_0_0_1px_rgba(15,23,42,0.06)] transition-transform duration-300 ease-out sm:w-sidebar"
        style={{
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <SidebarPanel key={variant} {...props} />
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
  isOpen,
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
  isOpen: boolean
}) {
  const publishHeader = usePublishSidebarHeader()
  const navItems = getNavItems(language)
  const [submenuParent, setSubmenuParent] = useState<NavItemResolved | null>(null)
  const currentLanguageName = languages.find((l) => l.code === language)?.name ?? 'English'

  const goToSubmenu = useCallback((item: NavItemResolved) => {
    if (item.children?.length) setSubmenuParent(item)
  }, [])

  const goBack = useCallback(() => setSubmenuParent(null), [])

  useEffect(() => {
    if (!isOpen) setSubmenuParent(null)
  }, [isOpen])

  useLayoutEffect(() => {
    if (submenuParent) {
      publishHeader({
        showBack: true,
        onBack: goBack,
        centerLogo: false,
      })
    } else {
      publishHeader({
        showBack: false,
        centerLogo: true,
      })
    }
  }, [submenuParent, publishHeader, goBack, language])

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

  const navigate = useNavigate()

  const handleLogin = () => {
    onClose()
    navigate('/login')
  }

  const isLevel1 = !!submenuParent

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div
        className="flex min-h-0 w-[200%] flex-1 transition-transform duration-300 ease-out"
        style={{ transform: isLevel1 ? 'translateX(-50%)' : 'translateX(0)' }}
        role="presentation"
      >
        <div className="flex h-full w-1/2 shrink-0 flex-col">
          <nav className="flex min-h-0 flex-1 flex-col overflow-y-auto" aria-label="Main">
            {navItems.map((item) =>
              item.children?.length ? (
                <button
                  key={item.id}
                  type="button"
                  className={MOBILE_NAV_ITEM_CLASS}
                  onClick={(e) => {
                    runMobileNavSweep(e.currentTarget)
                    goToSubmenu(item)
                  }}
                  aria-expanded={submenuParent?.id === item.id}
                >
                  <span className="relative z-[1] flex min-w-0 w-full items-center justify-between gap-3">
                    {item.label}
                    <ChevronRight className="size-5 shrink-0 text-muted-foreground/60" aria-hidden />
                  </span>
                  <span className="sidebar-mobile-nav-trigger-sweep" aria-hidden />
                </button>
              ) : item.href?.startsWith('/') ? (
                <Link
                  key={item.id}
                  to={item.href}
                  className={MOBILE_NAV_ITEM_CLASS}
                  onClick={(e) => {
                    runMobileNavSweep(e.currentTarget)
                    onClose()
                  }}
                >
                  <span className="relative z-[1] min-w-0 flex-1">{item.label}</span>
                  <span className="sidebar-mobile-nav-trigger-sweep" aria-hidden />
                </Link>
              ) : (
                <a
                  key={item.id}
                  href={item.href ?? '#'}
                  className={MOBILE_NAV_ITEM_CLASS}
                  onClick={(e) => {
                    e.preventDefault()
                    runMobileNavSweep(e.currentTarget)
                    onClose()
                  }}
                >
                  <span className="relative z-[1] min-w-0 flex-1">{item.label}</span>
                  <span className="sidebar-mobile-nav-trigger-sweep" aria-hidden />
                </a>
              ),
            )}
          </nav>

          <button
            type="button"
            className="sidebar-mobile-nav-trigger relative mt-auto flex w-full shrink-0 cursor-pointer items-center overflow-hidden border-t border-border px-6 py-4 text-left text-[15px] font-medium text-text-secondary outline-none transition-colors duration-300 ease-out hover:bg-neutral-200/25 hover:text-foreground focus-visible:bg-neutral-200/20 focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            onClick={(e) => {
              runMobileNavSweep(e.currentTarget)
              onSwitchVariant?.('language')
            }}
          >
            <span className="relative z-[1] flex w-full min-w-0 items-center gap-2">
              <Globe className="size-4 shrink-0" aria-hidden />
              {currentLanguageName}
              <ChevronRight className="ml-auto size-4 opacity-50" aria-hidden />
            </span>
            <span className="sidebar-mobile-nav-trigger-sweep" aria-hidden />
          </button>
        </div>

        <div className="flex h-full w-1/2 shrink-0 flex-col">
          {submenuParent && (
            <>
              <div className="shrink-0 px-6 pb-4 pt-6">
                <h1 className="font-heading text-4xl font-light tracking-tight text-foreground">
                  {submenuParent.label}
                </h1>
              </div>
              <nav
                className="flex min-h-0 flex-1 flex-col overflow-y-auto"
                aria-label={submenuParent.label}
              >
                {submenuParent.children!.map((child, i) =>
                child.href.startsWith('/') ? (
                  <Link
                    key={i}
                    to={child.href}
                    className={MOBILE_NAV_ITEM_CLASS}
                    onClick={(e) => {
                      runMobileNavSweep(e.currentTarget)
                      onClose()
                    }}
                  >
                    <span className="relative z-[1] min-w-0 flex-1">{child.label}</span>
                    <span className="sidebar-mobile-nav-trigger-sweep" aria-hidden />
                  </Link>
                ) : (
                  <a
                    key={i}
                    href={child.href}
                    className={MOBILE_NAV_ITEM_CLASS}
                    onClick={(e) => {
                      e.preventDefault()
                      runMobileNavSweep(e.currentTarget)
                      onClose()
                    }}
                  >
                    <span className="relative z-[1] min-w-0 flex-1">{child.label}</span>
                    <span className="sidebar-mobile-nav-trigger-sweep" aria-hidden />
                  </a>
                ),
              )}
              </nav>
            </>
          )}
        </div>
      </div>

      <div className="flex h-16 w-full shrink-0 border-t border-border">
        {user ? (
          <>
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-center justify-center rounded-none bg-[#f3f4f6] text-[15px] font-semibold text-text-primary transition-colors duration-200 ease-out hover:bg-[#e5e7eb] focus-visible:bg-[#e5e7eb] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={() => {
                onClose()
                onLogout?.()
              }}
            >
              {t?.logout ?? 'Log out'}
            </button>
            <button
              type="button"
              className="btn-sidebar-start-trading"
              onClick={() => {
                onClose()
                onStartTrading?.()
              }}
            >
              {t?.startTrading ?? 'Start Trading'}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-center justify-center rounded-none bg-[#f3f4f6] text-[15px] font-semibold text-text-primary transition-colors duration-200 ease-out hover:bg-[#e5e7eb] focus-visible:bg-[#e5e7eb] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={handleLogin}
            >
              {t?.logIn ?? 'Log In'}
            </button>
            <button
              type="button"
              className="flex flex-1 cursor-pointer items-center justify-center rounded-none bg-primary text-[15px] font-semibold text-white transition-colors duration-200 ease-out hover:bg-primary-active focus-visible:bg-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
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
  onOpenAccount,
  loginTitle,
}: {
  language: Language
  onClose: () => void
  onLoginSuccess: (token: string, user: unknown) => void
  onSwitchToRegister: () => void
  onOpenAccount?: () => void
  loginTitle?: string
}) {
  const publishHeader = usePublishSidebarHeader()
  const tr = translations[language]
  const [authStep, setAuthStep] = useState<AuthStep>('login')

  useLayoutEffect(() => {
    publishHeader({ showBack: false, centerLogo: false })
  }, [publishHeader])

  // «Open Account» в форме логина → переключаем сайдбар на get-started/open-account
  // Если проп не передан — fallback: закрываем сайдбар и открываем Register модалку
  const handleOpenAccount = onOpenAccount ?? (() => { onClose(); onSwitchToRegister() })

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-8 py-8 lg:px-12">
      {authStep === 'login' && (
        <h1 className="mb-8 font-heading text-4xl font-light tracking-tight text-foreground">
          {loginTitle ?? tr.nav.logIn}
        </h1>
      )}
      <AuthFlowContainer
        language={language}
        variant="panel"
        onSuccess={onLoginSuccess}
        onClose={onClose}
        onSwitchToRegister={handleOpenAccount}
        onStepChange={setAuthStep}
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
  const publishHeader = usePublishSidebarHeader()
  const tr = translations[language]

  useLayoutEffect(() => {
    publishHeader({ showBack: false, centerLogo: false })
  }, [publishHeader])

  return (
    <div className="overflow-y-auto px-8 py-10 lg:px-12">
      <h1 className="mb-8 font-heading text-4xl font-light tracking-tight text-foreground">
        {tr.sidebar.language}
      </h1>
      <h6 className="mb-3 p-0 text-[0.847em] font-normal leading-normal text-muted-foreground">Global</h6>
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
                className={`flex w-full cursor-pointer items-center gap-3 px-0 py-2 text-left text-inherit transition-colors hover:bg-transparent hover:font-semibold hover:text-text-primary focus:bg-transparent focus:font-semibold focus:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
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
  initialView,
}: {
  isOpen: boolean
  onClose: () => void
  onLoginClick?: () => void
  language: Language
  onRegisterSuccess?: (token: string, user: unknown) => void
  initialView?: 'contact' | 'open-account'
}) {
  const publishHeader = usePublishSidebarHeader()
  const [view, setView] = useState<SidebarGetStartedView>(initialView ?? 'default')

  const ta = translations[language].auth
  const th = translations[language].hero
  const tn = translations[language].nav

  useEffect(() => {
    if (isOpen) {
      // Re-apply initialView on each open (useState only works on first mount)
      setView(initialView ?? 'default')
    }
  }, [isOpen, initialView])

  const goDefault = useCallback(() => setView('default'), [])

  useLayoutEffect(() => {
    if (view === 'default') {
      publishHeader({ showBack: false, centerLogo: false })
    } else if (view === 'contact') {
      publishHeader({ showBack: true, onBack: goDefault, centerLogo: false })
    } else {
      // open-account: Back only makes sense if user navigated here from 'default' view;
      // when opened directly (initialView='open-account') there is nothing to go back to
      const cameFromDefault = initialView !== 'open-account'
      publishHeader({
        showBack: cameFromDefault,
        onBack: cameFromDefault ? goDefault : undefined,
        centerLogo: false,
      })
    }
  }, [view, publishHeader, goDefault, initialView])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {view === 'default' && (
        <div
          key="gs-default"
          className="animate-in fade-in slide-in-from-right-2 flex min-h-0 flex-1 flex-col duration-200 ease-out"
        >
          <div className="mx-auto flex w-full max-w-[544px] flex-1 flex-col px-8 pb-10 pt-12 lg:px-12 lg:pt-16">
            <h1 className="mb-8 font-heading text-5xl font-light leading-[1.1] tracking-tight text-foreground lg:text-6xl">
              {tn.getStarted}
            </h1>
            <div className="space-y-4 py-2">
              <button
                type="button"
                className="group flex h-[56px] w-full cursor-pointer items-center justify-center rounded-[6px] bg-primary text-primary-foreground shadow-xs transition-colors duration-200 ease-out hover:bg-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onClick={() => setView('contact')}
              >
                <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                  {th.contactUs}
                </span>
                <ArrowHover />
              </button>
              <button
                type="button"
                className="group btn-base btn-chevron-current flex h-[59px] w-full cursor-pointer items-center justify-center rounded-[6px] border-[1.5px] border-primary bg-transparent text-primary shadow-xs hover:border-primary-active hover:bg-primary/5 hover:text-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                onClick={() => setView('open-account')}
              >
                <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
                  {ta.openAccount}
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
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-8 py-8 lg:px-12">
            <h1 className="mb-8 font-heading text-4xl font-light tracking-tight text-foreground">
              {th.contactUs}
            </h1>
            <ContactUsLeadForm
              idPrefix="sidebar-contact"
              selectContentZClass="z-[200]"
              afterSubmit={
                <>
                  <span className="text-muted-foreground">{th.contactLeadIn} </span>
                  <button
                    type="button"
                    className="cursor-pointer font-medium text-primary underline-offset-2 transition-colors hover:text-primary-active hover:underline"
                    onClick={() => setView('open-account')}
                  >
                    {th.contactApplicationLink}
                  </button>
                </>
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
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-8 py-8 lg:px-12">
            <h1 className="mb-8 font-heading text-4xl font-light tracking-tight text-foreground">
              {ta.openAccount}
            </h1>
            <OpenAccountLeadForm
              idPrefix="sidebar-open-account"
              selectContentZClass="z-[200]"
              language={language}
              onRegisterSuccess={onRegisterSuccess}
              afterSubmit={
                <>
                  <span className="text-muted-foreground">
                    {ta.hasAccount.includes('?') ? `${ta.hasAccount.split('?')[0]}?` : ta.hasAccount}{' '}
                  </span>
                  <button
                    type="button"
                    className="cursor-pointer font-medium text-primary underline-offset-2 transition-colors hover:text-primary-active hover:underline"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => onLoginClick?.()}
                  >
                    {ta.loginButton} →
                  </button>
                </>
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

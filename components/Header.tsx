import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Language } from '../App'
import { translations } from '../translations'
import { ChevronRight, Globe } from 'lucide-react'
import { HEADER_CONTAINER_CLASS } from '../config/layout'
import { getNavItems, isDesktopNavItemActive } from '../config/nav'
import { OPEN_GET_STARTED_SIDEBAR_EVENT } from '../utils/openGetStartedSidebar'
import { CLOSE_MAIN_SIDEBAR_EVENT } from '../utils/closeMainSidebar'
import { OPEN_LANGUAGE_SIDEBAR_EVENT } from '../utils/openLanguageSidebar'
import { Sidebar } from './Sidebar'
import { cn } from './ui/utils'

interface HeaderProps {
  language: Language
  setLanguage: (lang: Language) => void
  onLoginClick?: () => void
  onRegisterClick?: () => void

  onLoginSuccess?: (token: string, user: unknown) => void

  onOpenAccountRegisterSuccess?: (token: string, user: unknown) => void
  onStartTrading?: () => void
  user?: any
  onLogout?: () => void
}

function DesktopNavDropdown({
  label,
  items,
  active,
}: {
  label: string
  items: { label: string; href: string }[]
  active: boolean
}) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className="group relative flex h-full items-stretch"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className={cn(
          'relative inline-flex h-full w-max cursor-pointer items-center justify-center text-[15px] font-medium transition-colors duration-200 ease-out outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0 lg:max-[1100px]:text-[14px]',
          active ? 'text-foreground' : 'text-foreground/80',
        )}
        aria-expanded={open}
        aria-haspopup="true"
      >
        {label}
        <span
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100 group-focus-within:scale-x-100"
          aria-hidden
        />
      </button>
      {open && (
        <div
          data-state="open"
          className="absolute left-0 top-full z-50 mt-0 min-w-[220px] overflow-hidden rounded-lg border border-black/[0.06] bg-surface-frost py-2 shadow-lg origin-top animate-in fade-in-0 slide-in-from-top-4 duration-200 ease-out"
          role="menu"
        >
          <div className="dropdown-menu-scroll">
            {items.map((child, i) =>
              child.href.startsWith('/') ? (
                <Link
                  key={i}
                  to={child.href}
                  className="block cursor-pointer px-4 py-2.5 text-[15px] font-medium text-foreground transition-colors hover:bg-accent/10 hover:text-accent"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                >
                  {child.label}
                </Link>
              ) : (
                <a
                  key={i}
                  href={child.href}
                  className="block cursor-pointer px-4 py-2.5 text-[15px] font-medium text-foreground transition-colors hover:bg-accent/10 hover:text-accent"
                  role="menuitem"
                  onClick={(e) => e.preventDefault()}
                >
                  {child.label}
                </a>
              )
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const LANGUAGES: { code: Language; name: string; icon?: ReactNode }[] = [
  { code: 'en', name: 'English', icon: <img src="/icons/en.svg" alt="" className="size-4 shrink-0" width={16} height={16} /> },
  { code: 'ru', name: 'Русский', icon: <img src="/icons/ru.svg" alt="" className="size-4 shrink-0" width={16} height={16} /> },
  { code: 'es', name: 'Español', icon: <img src="/icons/es.svg" alt="" className="size-4 shrink-0" width={16} height={16} /> },
  { code: 'pl', name: 'Polski', icon: <img src="/icons/pl.svg" alt="" className="size-4 shrink-0" width={16} height={16} /> },
]

export function Header({
  language,
  setLanguage,
  onLoginClick,
  onRegisterClick,
  onLoginSuccess,
  onOpenAccountRegisterSuccess,
  onStartTrading,
  user,
  onLogout,
}: HeaderProps) {
  const t = translations[language].nav
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarVariant, setSidebarVariant] = useState<'language' | 'get-started' | 'mobile' | 'login'>(
    'language',
  )
  const [gsInitialView, setGsInitialView] = useState<'contact' | 'open-account' | undefined>()
  const [scrolled, setScrolled] = useState(false)

  // ─── Single source of truth: direct state + hash sync ──────────────
  const openSidebar = useCallback(
    (variant: 'language' | 'get-started' | 'mobile' | 'login', opts?: { getStartedView?: 'contact' | 'open-account' }) => {
      setSidebarVariant(variant)
      setGsInitialView(variant === 'get-started' ? opts?.getStartedView : undefined)
      setSidebarOpen(true)
      // Sync URL hash for bookmark-able states
      if (variant === 'login') {
        if (window.location.hash !== '#login') window.location.hash = '#login'
      } else if (variant === 'get-started' && opts?.getStartedView === 'open-account') {
        if (window.location.hash !== '#register') window.location.hash = '#register'
      } else {
        // language / mobile / default get-started — clear login/register hash
        const h = window.location.hash
        if (h === '#login' || h === '#register') window.location.hash = ''
      }
    },
    [],
  )

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false)
    const h = window.location.hash
    if (h === '#login' || h === '#register') {
      // navigate with replace removes hash cleanly (/path, not /path#)
      // and avoids browser-native scroll that window.location.hash = '' triggers
      navigate(window.location.pathname + window.location.search, { replace: true })
    }
  }, [navigate])

  // ─── Hash sync (for external navigation: URL bar, back button, page buttons) ──
  useEffect(() => {
    const syncHashToSidebar = () => {
      const h = window.location.hash
      if (h === '#login') {
        const token = localStorage.getItem('auth_token')
        if (token) { window.location.hash = ''; return }
        // #login hash is used by Start Trading button → open login sidebar
        setSidebarVariant('login')
        setGsInitialView(undefined)
        setSidebarOpen(true)
      } else if (h === '#register') {
        setSidebarVariant('get-started')
        setGsInitialView('open-account')
        setSidebarOpen(true)
      }
    }
    window.addEventListener('hashchange', syncHashToSidebar)
    syncHashToSidebar()
    return () => window.removeEventListener('hashchange', syncHashToSidebar)
  }, [])

  useEffect(() => {
    const onGlobalOpenGetStarted = () => {
      setSidebarVariant('get-started')
      setGsInitialView('open-account')
      setSidebarOpen(true)
    }
    window.addEventListener(OPEN_GET_STARTED_SIDEBAR_EVENT, onGlobalOpenGetStarted)
    return () => window.removeEventListener(OPEN_GET_STARTED_SIDEBAR_EVENT, onGlobalOpenGetStarted)
  }, [])

  useEffect(() => {
    const onOpenLanguage = () => openSidebar('language')
    window.addEventListener(OPEN_LANGUAGE_SIDEBAR_EVENT, onOpenLanguage)
    return () => window.removeEventListener(OPEN_LANGUAGE_SIDEBAR_EVENT, onOpenLanguage)
  }, [openSidebar])

  useEffect(() => {
    const onCloseMainSidebar = () => closeSidebar()
    window.addEventListener(CLOSE_MAIN_SIDEBAR_EVENT, onCloseMainSidebar)
    return () => window.removeEventListener(CLOSE_MAIN_SIDEBAR_EVENT, onCloseMainSidebar)
  }, [closeSidebar])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSidebar()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [closeSidebar])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0)
    onScroll() // initial check
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navItems = getNavItems(language)
  const linkClass =
    'inline-flex h-full w-max cursor-pointer items-center justify-center text-[15px] font-medium text-foreground transition-colors duration-200 ease-out outline-none hover:text-accent focus-visible:text-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0 lg:max-[1100px]:text-[14px]'
  const ctaClass =
    'group relative inline-flex h-full shrink-0 cursor-pointer items-center justify-center rounded-none bg-primary px-5 text-[15px] font-medium leading-6 text-primary-foreground transition-colors duration-200 ease-out outline-none hover:bg-primary-active focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-50 lg:max-[1100px]:px-4 lg:max-[1100px]:text-[14px]'
  const isMobileMenuOpen = sidebarOpen && sidebarVariant === 'mobile'

  const actionsBlock = (
    <>
      <button
        type="button"
        onClick={() => openSidebar('language')}
        className="flex h-full cursor-pointer items-center justify-center p-2 text-foreground transition-colors duration-200 ease-out hover:text-accent focus-visible:text-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0 lg:max-[1100px]:aspect-square lg:max-[1100px]:size-9 lg:max-[1100px]:shrink-0 lg:max-[1100px]:rounded-md lg:max-[1100px]:p-0 lg:max-[1100px]:text-foreground/80 lg:max-[1100px]:hover:bg-foreground/[0.06] lg:max-[1100px]:hover:text-foreground"
        aria-label="Language"
      >
        <Globe className="size-5 lg:max-[1100px]:size-[1.125rem]" aria-hidden />
      </button>
      {user ? (
        <>
          <button type="button" onClick={onLogout} className={linkClass}>
            {t.logout}
          </button>
          <button
            type="button"
            onClick={onStartTrading}
            className="group btn-header-start-trading lg:max-[1100px]:px-4 lg:max-[1100px]:text-[14px]"
          >
            <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">
              {t.startTrading}
            </span>
            <span className="btn-chevron-wrap btn-chevron-wrap-5">
              <ChevronRight className="h-4 w-4 btn-chevron-reveal" aria-hidden />
            </span>
          </button>
        </>
      ) : (
        <>
          <button type="button" onClick={() => navigate('/login')} className={linkClass}>
            {t.logIn}
          </button>
          <button
            type="button"
            onClick={() => openSidebar('get-started', { getStartedView: 'open-account' })}
            className={`${ctaClass} shadow-xs`}
          >
            <span className="transition-[margin] duration-200 ease-out group-hover:mr-1.5 group-focus-visible:mr-1.5">{t.getStarted}</span>
            <span className="btn-chevron-wrap btn-chevron-wrap-4" aria-hidden>
              <ChevronRight className="h-4 w-4 btn-chevron-reveal" />
            </span>
          </button>
        </>
      )}
    </>
  )

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-surface-frost transition-[height] duration-300 ease-out ${scrolled ? 'h-14' : 'h-header'}`}
    >
      <div className={`relative mx-auto h-full w-full lg:mr-auto ${HEADER_CONTAINER_CLASS}`}>
        <div className="flex h-full items-center justify-between">
          {/* LEFT — Logo */}
          <Link to="/" className="flex shrink-0 cursor-pointer items-center lg:max-[1100px]:max-w-[min(100%,11.5rem)]" aria-label="Frontegra Strategies — home">
            <img
              src="/icons/frontegra-logo.svg"
              alt="Frontegra Strategies"
              className={`w-auto max-w-full object-contain object-left transition-[height,transform] duration-300 ease-out lg:max-[1100px]:scale-[0.88] lg:max-[1100px]:origin-left ${scrolled ? 'h-14' : 'h-20'}`}
            />
          </Link>

          {/* CENTER — Navigation with dropdowns (lg+), centered */}
          <div className="hidden h-full grow flex-row items-stretch justify-center lg:flex">
            <nav
              className="flex h-full max-w-nav-list flex-1 list-none items-stretch justify-center gap-x-4 px-3 lg:max-[1100px]:gap-x-2.5 lg:max-[1100px]:px-1.5 xl:gap-x-6 2xl:gap-x-10 xl:px-4 2xl:px-5"
              aria-label="Main"
            >
              {navItems.map((item) => {
                const navActive = isDesktopNavItemActive(item, pathname)
                if (item.children?.length) {
                  return (
                    <DesktopNavDropdown
                      key={item.id}
                      label={item.label}
                      items={item.children}
                      active={navActive}
                    />
                  )
                }
                if (item.href?.startsWith('/')) {
                  return (
                    <Link
                      key={item.id}
                      to={item.href}
                      className={cn(
                        'group relative inline-flex h-full w-max cursor-pointer items-center justify-center text-[15px] font-medium transition-colors duration-200 ease-out outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0 lg:max-[1100px]:text-[14px]',
                        navActive ? 'text-foreground' : 'text-foreground/80',
                      )}
                    >
                      {item.label}
                      <span
                        className="pointer-events-none absolute bottom-0 left-0 right-0 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100 group-focus-within:scale-x-100"
                        aria-hidden
                      />
                    </Link>
                  )
                }
                return (
                  <a
                    key={item.id}
                    href={item.href ?? '#'}
                    className="relative inline-flex h-full w-max cursor-pointer items-center justify-center text-[15px] font-medium text-foreground/80 transition-colors duration-200 ease-out hover:text-foreground focus-visible:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0 lg:max-[1100px]:text-[14px]"
                  >
                    {item.label}
                  </a>
                )
              })}
            </nav>
          </div>

          {/* RIGHT — Globe, Login, Get Started*/}
          <div className="hidden h-full w-header-actions shrink-0 flex-row items-center justify-end gap-4 px-2 lg:flex lg:max-[1100px]:w-auto lg:max-[1100px]:max-w-[15.5rem] lg:max-[1100px]:gap-2 xl:hidden">
            {actionsBlock}
          </div>

          {/* MOBILE — Hamburger */}
          <button
            type="button"
            className="cursor-pointer p-2 text-foreground transition-colors duration-200 ease-out hover:text-accent focus-visible:ring-2 focus-visible:ring-ring/50 lg:hidden"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            onClick={() => {
              if (isMobileMenuOpen) {
                closeSidebar()
                return
              }
              openSidebar('mobile')
            }}
          >
            <svg width="24" height="20" viewBox="0 0 24 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-5 w-6">
              <path
                d="M0 1H24"
                stroke="currentColor"
                strokeWidth="1.5"
                className={`origin-center transition-transform duration-300 ease-out ${isMobileMenuOpen ? 'translate-y-[9px] rotate-45' : ''}`}
              />
              <path
                d="M0 10H24"
                stroke="currentColor"
                strokeWidth="1.5"
                className={`origin-center transition-opacity duration-200 ease-out ${isMobileMenuOpen ? 'opacity-0' : 'opacity-100'}`}
              />
              <path
                d="M0 19H24"
                stroke="currentColor"
                strokeWidth="1.5"
                className={`origin-center transition-transform duration-300 ease-out ${isMobileMenuOpen ? '-translate-y-[9px] -rotate-45' : ''}`}
              />
            </svg>
          </button>
        </div>
      </div>

    
      <div className="absolute right-0 top-0 hidden h-full flex-row items-center justify-end gap-5 pl-3 xl:flex 2xl:gap-6 2xl:pl-4">
        {actionsBlock}
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
        variant={sidebarVariant}
        onSwitchVariant={(v) => v === 'get-started' ? openSidebar('get-started', { getStartedView: 'open-account' }) : setSidebarVariant(v)}
        language={language}
        setLanguage={setLanguage}
        languages={LANGUAGES}
        t={t}
        onLoginClick={() => {
          // If already on the /login page — just close the sidebar
          if (window.location.pathname === '/login') { closeSidebar(); return }
          openSidebar('login')
        }}
        onLoginSuccess={onLoginSuccess}
        onOpenAccountRegisterSuccess={onOpenAccountRegisterSuccess}
        onSwitchToRegister={() => openSidebar('get-started', { getStartedView: 'open-account' })}
        onOpenAccount={() => openSidebar('get-started', { getStartedView: 'open-account' })}
        onStartTrading={onStartTrading}
        onLogout={onLogout}
        user={user}
        initialGetStartedView={gsInitialView}
      />
    </header>
  )
}
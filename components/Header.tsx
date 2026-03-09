import { type ReactNode, useEffect, useState } from 'react'
import { Language } from '../App'
import { translations } from '../translations'
import { ChevronRight, Menu, Globe } from 'lucide-react'
import { CONTAINER_CLASS } from '../config/layout'
import { getNavItems } from '../config/nav'
import { Sidebar } from './Sidebar'

interface HeaderProps {
  language: Language
  setLanguage: (lang: Language) => void
  onLoginClick?: () => void
  onRegisterClick?: () => void
  onStartTrading?: () => void
  user?: any
  onLogout?: () => void
}

function DesktopNavDropdown({
  label,
  items,
}: {
  label: string
  items: { label: string; href: string }[]
}) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className="relative flex h-full items-stretch"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        className={`inline-flex h-full w-max items-center justify-center border-b-2 -mb-px text-[15px] font-medium transition-all duration-200 ease-out outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0 ${
          open ? 'border-primary text-accent' : 'border-transparent text-foreground hover:border-primary hover:text-accent focus-visible:border-primary focus-visible:text-accent'
        }`}
        aria-expanded={open}
        aria-haspopup="true"
      >
        {label}
      </button>
      {open && (
        <div
          data-state="open"
          className="absolute left-0 top-full z-50 mt-0 min-w-[220px] overflow-hidden rounded-lg border border-border bg-background py-2 shadow-lg origin-top animate-in fade-in-0 slide-in-from-top-4 duration-200 ease-out"
          role="menu"
        >
          <div className="dropdown-menu-scroll">
            {items.map((child, i) => (
              <a
                key={i}
                href={child.href}
                className="block px-4 py-2.5 text-[15px] font-medium text-foreground transition-colors hover:bg-accent/10 hover:text-accent"
                role="menuitem"
                onClick={(e) => e.preventDefault()}
              >
                {child.label}
              </a>
            ))}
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
  onStartTrading,
  user,
  onLogout,
}: HeaderProps) {
  const t = translations[language].nav
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarVariant, setSidebarVariant] = useState<'language' | 'get-started' | 'mobile'>('language')
  const [scrolled, setScrolled] = useState(false)

  const openSidebar = (variant: 'language' | 'get-started' | 'mobile') => {
    setSidebarVariant(variant)
    setSidebarOpen(true)
  }
  const closeSidebar = () => setSidebarOpen(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSidebar()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0)
    onScroll() // initial check
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navItems = getNavItems(language)
  const linkClass =
    'inline-flex h-full w-max items-center justify-center text-[15px] font-medium text-foreground transition-colors duration-200 ease-out outline-none hover:text-accent focus-visible:text-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0'
  const navLinkClass =
    'inline-flex h-full w-max items-center justify-center border-b-2 -mb-px border-transparent text-[15px] font-medium text-foreground transition-all duration-200 ease-out outline-none hover:border-primary hover:text-accent focus-visible:border-primary focus-visible:text-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0'
  const ctaClass =
    'group relative inline-flex h-full shrink-0 cursor-pointer items-center justify-center rounded-none bg-primary px-5 text-[15px] font-medium leading-6 text-primary-foreground transition-colors duration-200 ease-out outline-none hover:bg-primary-active focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-50'

  const actionsBlock = (
    <>
      <button
        type="button"
        onClick={() => openSidebar('language')}
        className="flex h-full items-center justify-center p-2 text-foreground transition-colors duration-200 ease-out hover:text-accent focus-visible:text-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0"
        aria-label="Language"
      >
        <Globe className="size-5" aria-hidden />
      </button>
      {user ? (
        <>
          <button type="button" onClick={onLogout} className={linkClass}>
            {t.logout}
          </button>
          <button type="button" onClick={onStartTrading} className={ctaClass}>
            {t.startTrading}
          </button>
        </>
      ) : (
        <>
          <button type="button" onClick={onLoginClick} className={linkClass}>
            {t.logIn}
          </button>
          <button
            type="button"
            onClick={() => openSidebar('get-started')}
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
    <header className={`fixed inset-x-0 top-0 z-50 bg-background transition-[height,box-shadow,border-color] duration-300 ease-out ${scrolled ? 'h-[56px] border-b border-border/50' : 'h-header'}`}>
      {/* Контент (лого + нав + дії): max-w контейнер, actions absolute з 2xl */}
      <div className={`relative mx-auto h-full w-full lg:mr-header-actions ${CONTAINER_CLASS}`}>
        <div className="flex h-full items-center justify-between">
          {/* LEFT — Logo */}
          <a href="#" className="flex shrink-0 items-center" aria-label="EXANTE — home">
            <img src="/logo.svg" alt="EXANTE" className={`w-auto transition-[height] duration-300 ease-out ${scrolled ? 'h-8' : 'h-10'}`} />
          </a>

          {/* CENTER — Navigation with dropdowns (lg+), centered */}
          <div className="hidden h-full grow flex-row items-center justify-center lg:flex">
            <nav
              className="flex h-full max-w-nav-list flex-1 list-none items-center justify-center gap-x-6 xl:gap-x-8 2xl:gap-x-10 px-5"
              aria-label="Main"
            >
              {navItems.map((item) =>
                item.children?.length ? (
                  <DesktopNavDropdown key={item.id} label={item.label} items={item.children} />
                ) : (
                  <a key={item.id} href={item.href ?? '#'} className={navLinkClass}>
                    {item.label}
                  </a>
                )
              )}
            </nav>
          </div>

          {/* RIGHT — Globe, Login, Get Started: lg-xl inline */}
          <div className="hidden h-full w-header-actions shrink-0 flex-row items-center justify-end gap-6 px-4 lg:flex xl:hidden">
            {actionsBlock}
          </div>

          {/* MOBILE — Hamburger */}
          <button
            type="button"
            className="p-2 text-foreground transition-colors duration-200 ease-out hover:text-accent focus-visible:ring-2 focus-visible:ring-ring/50 lg:hidden"
            aria-label="Open menu"
            onClick={() => openSidebar('mobile')}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* RIGHT absolute xl+: Globe, Login, Get Started — прижатий до правого краю viewport (як reference) */}
      <div className="absolute right-0 top-0 hidden h-full flex-row items-center justify-end gap-6 pl-4 xl:flex">
        {actionsBlock}
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={closeSidebar}
        variant={sidebarVariant}
        onSwitchVariant={setSidebarVariant}
        language={language}
        setLanguage={setLanguage}
        languages={LANGUAGES}
        t={t}
        onLoginClick={onLoginClick}
        onStartTrading={onStartTrading}
        onLogout={onLogout}
        user={user}
      />
    </header>
  )
}
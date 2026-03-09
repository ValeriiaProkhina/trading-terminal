import { type ReactNode, useEffect, useState } from 'react'
import { Language } from '../App'
import { translations } from '../translations'
import {ChevronRight, Menu, Globe } from 'lucide-react'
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

  const navItems = [t.clients, t.trading, t.technology, t.insights, t.aboutUs]
  const linkClass =
    'inline-flex h-full w-max items-center justify-center text-[15px] font-medium text-foreground transition-colors outline-none hover:text-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0'
  const ctaClass =
    'group relative inline-flex h-full shrink-0 cursor-pointer items-center justify-center rounded-none bg-primary px-5 py-4 text-[15px] font-medium leading-6 text-primary-foreground shadow-xs transition-all duration-200 outline-none hover:bg-primary-active focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0 disabled:pointer-events-none disabled:opacity-50'

  const actionsBlock = (
    <>
      <button
        type="button"
        onClick={() => openSidebar('language')}
        className="p-2 text-foreground transition-colors hover:text-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-0"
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
            className={ctaClass}
          >
            <span>{t.getStarted}</span>
            <ChevronRight
              className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 scale-0 opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100"
              aria-hidden
            />
          </button>
        </>
      )}
    </>
  )

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-header border-b border-border bg-background shadow-header">
      {/* Контент (лого + нав): резерв праворуч під блок дій з lg */}
      <div className="mx-auto h-header w-full max-w-[1440px] 3xl:max-w-[1520px] px-6 md:px-10 lg:px-12 2xl:px-12 lg:mr-header-actions">
        <div className="relative flex h-full items-center justify-between">
          {/* LEFT — Logo */}
          <a href="#" className="flex shrink-0 items-center" aria-label="EXANTE — home">
            <img src="/logo.svg" alt="EXANTE" className="h-8 w-auto" />
          </a>

          {/* CENTER — Navigation (lg+, grow, centered) */}
          <div className="hidden h-full grow flex-row justify-center lg:flex">
            <nav
              className="flex h-full max-w-nav-list flex-1 items-stretch gap-x-8 xl:justify-between px-5"
              aria-label="Main"
            >
              {navItems.map((item, i) => (
                <a key={i} href="#" className={linkClass}>
                  {item}
                </a>
              ))}
            </nav>
          </div>

          {/* MOBILE — Hamburger */}
          <button
            type="button"
            className="p-2 text-foreground lg:hidden"
            aria-label="Open menu"
            onClick={() => openSidebar('mobile')}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* RIGHT — absolute, full height, прижатий до правого краю (lg+): Globe, Login, Get Started */}
      <div className="absolute right-0 top-0 hidden h-full w-header-actions flex-row items-stretch justify-end gap-4 lg:flex">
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
        navItems={navItems}
        t={t}
        onLoginClick={onLoginClick}
        onStartTrading={onStartTrading}
        onLogout={onLogout}
        user={user}
      />
    </header>
  )
}
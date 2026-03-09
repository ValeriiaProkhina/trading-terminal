import { type ReactNode } from 'react'
import { X, Globe, ChevronRight } from 'lucide-react'
import { Language } from '../App'

type SidebarVariant = 'language' | 'get-started' | 'mobile'

interface SidebarBaseProps {
  isOpen: boolean
  onClose: () => void
  variant: SidebarVariant
  onSwitchVariant?: (v: 'language' | 'get-started') => void
  /** For variant="language" */
  language?: Language
  setLanguage?: (lang: Language) => void
  languages?: { code: Language; name: string; icon?: ReactNode }[]
  /** For variant="mobile" */
  navItems?: string[]
  t?: { logIn: string; getStarted: string; logout?: string; startTrading?: string }
  onLoginClick?: () => void
  onStartTrading?: () => void
  onLogout?: () => void
  user?: unknown
}

const variantLabel: Record<SidebarVariant, string> = {
  language: 'Language',
  'get-started': 'Get Started',
  mobile: 'Menu',
}

export function Sidebar({
  isOpen,
  onClose,
  variant,
  onSwitchVariant,
  language,
  setLanguage,
  languages = [],
  navItems = [],
  t,
  onLoginClick,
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
              <a href="#" className="flex items-center" aria-label="Home" onClick={onClose}>
                <img src="/logo.svg" alt="" className="h-7 w-auto" />
              </a>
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
            {variant === 'get-started' && <SidebarGetStartedContent onClose={onClose} />}
            {variant === 'mobile' && (
              <SidebarMobileContent
                navItems={navItems}
                language={language}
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
  navItems,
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
  navItems: string[]
  language?: Language
  languages?: { code: Language; name: string; icon?: ReactNode }[]
  t?: { logIn: string; getStarted: string; logout?: string; startTrading?: string }
  onClose: () => void
  onSwitchVariant?: (v: 'language' | 'get-started') => void
  onLoginClick?: () => void
  onStartTrading?: () => void
  onLogout?: () => void
  user?: unknown
}) {
  const currentLanguageName = language ? (languages.find((l) => l.code === language)?.name ?? 'English') : 'English'

  const handleLogin = () => {
    onClose()
    onLoginClick?.()
  }

  return (
    <div className="flex h-full flex-col px-0 py-0">
      {/* 1. Main navigation — flex-1, borders between items */}
      <nav className="flex flex-1 flex-col" aria-label="Main">
        {navItems.map((label, i) => (
          <button
            key={i}
            type="button"
            className="flex w-full items-center justify-between border-b border-border px-6 py-4 text-left text-[17px] font-medium text-text-primary transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            onClick={onClose}
          >
            {label}
            <ChevronRight className="size-5 shrink-0 text-muted-foreground/60" aria-hidden />
          </button>
        ))}
      </nav>

      {/* 2. Language selector — mt-auto, sticky above buttons */}
      <button
        type="button"
        className="mt-auto flex w-full justify-center items-center gap-2 px-6 py-4 text-left text-[15px] font-medium text-text-secondary transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        onClick={() => onSwitchVariant?.('language')}
      >
        <span className="flex items-center gap-2"><Globe className="size-4 shrink-0" aria-hidden />
        {currentLanguageName} <ChevronRight className="ml-auto size-4 opacity-50" aria-hidden /></span>
      
      </button>

      {/* 3. Footer: Log In | Get Started — h-16, rounded-none */}
      <div className="flex h-16 w-full shrink-0 border-t border-border">
        {user ? (
          <>
            <button
              type="button"
              className="flex flex-1 items-center justify-center rounded-none bg-[#f3f4f6] text-[15px] font-semibold text-text-primary transition-colors hover:bg-[#e5e7eb] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={() => {
                onClose()
                onLogout?.()
              }}
            >
              {t?.logout ?? 'Log out'}
            </button>
            <button
              type="button"
              className="flex flex-1 items-center justify-center rounded-none bg-primary text-[15px] font-semibold text-white transition-colors hover:bg-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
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
              className="flex flex-1 items-center justify-center rounded-none bg-[#f3f4f6] text-[15px] font-semibold text-text-primary transition-colors hover:bg-[#e5e7eb] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              onClick={handleLogin}
            >
              {t?.logIn ?? 'Log In'}
            </button>
            <button
              type="button"
              className="flex flex-1 items-center justify-center rounded-none bg-primary text-[15px] font-semibold text-white transition-colors hover:bg-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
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

function SidebarGetStartedContent({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-1 flex-col px-8 pt-16 pb-10 lg:px-12">
      <div className="mx-auto w-full max-w-[420px]">
        <h2 className="font-heading font-light text-[40px] leading-tight tracking-tight text-textMain mb-5 md:mb-6 lg:mb-8 xl:mb-12">
          Get Started
        </h2>

        <div className="space-y-4 py-2">
          {/* Primary — Contact Us */}
          <button
            type="button"
            className="group flex h-14 w-full items-center justify-center gap-2 rounded-[6px] bg-primary text-primary-foreground shadow-xs transition-all duration-200 hover:bg-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={onClose}
          >
            <span className="transition-all duration-200 ease-out group-hover:mr-1.5 group-focus:mr-1.5">
              Contact Us
            </span>
            <ArrowHover />
          </button>

          {/* Outline — Open Account */}
          <button
            type="button"
            className="group flex h-14 w-full items-center justify-center gap-2 rounded-[6px] border-[1.5px] border-primary bg-transparent text-primary shadow-xs transition-all duration-200 hover:border-primary-active hover:text-primary-active focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={onClose}
          >
            <span className="transition-all duration-200 ease-out group-hover:mr-1.5 group-focus:mr-1.5">
              Open Account
            </span>
            <ArrowHover />
          </button>

          {/* Text — Try Demo */}
          <div className="pt-2 text-center">
            <button
              type="button"
              className="w-full border-none bg-transparent p-0 text-center text-primary underline transition-colors hover:text-primary-active focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              onClick={onClose}
            >
              Try Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ArrowHover() {
  return (
    <span className="inline-flex scale-0 opacity-0 transition-all duration-200 ease-out group-hover:scale-100 group-hover:opacity-100 group-focus:scale-100 group-focus:opacity-100">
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
  )
}
